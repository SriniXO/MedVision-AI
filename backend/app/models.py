import torch
import torch.nn as nn
import torch.nn.functional as F
import numpy as np
import cv2
from PIL import Image, ImageOps
import io
import base64

# Scan types and the findings each one would be classified into.
# Keep in step with frontend/src/scanTypes.js
SCAN_CLASSES = {
    'chest_xray': ['Pneumonia', 'Tuberculosis', 'Normal'],
    'bone_xray': ['Fracture', 'Normal'],
    'knee_xray': ['Osteoarthritis', 'Normal'],
    'spine_xray': ['Vertebral Fracture', 'Scoliosis', 'Normal'],
    'dental_xray': ['Dental Caries', 'Periapical Lesion', 'Impacted Tooth', 'Normal'],
    'abdominal_xray': ['Bowel Obstruction', 'Kidney Stones', 'Normal'],
    'brain_mri': ['Glioma', 'Meningioma', 'Pituitary Tumor', 'No Tumor'],
    'skin_lesion': ['Melanoma', 'Basal Cell Carcinoma', 'Nevus'],
    'retinal_image': ['Severe Diabetic Retinopathy', 'Mild Diabetic Retinopathy', 'Normal Retina'],
}

# Reported with every result so saved records show what produced them
MODEL_NAME = "Untrained demo CNN"

# Limits memory use: a small file can decompress into a huge image
MAX_IMAGE_PIXELS = 50_000_000

class InvalidImageError(ValueError):
    """The upload can't be used; the message is safe to show to the user."""

def load_image(image_bytes: bytes) -> Image.Image:
    """Decode a PNG or JPG upload to 8-bit RGB."""
    try:
        image = Image.open(io.BytesIO(image_bytes), formats=("PNG", "JPEG"))
        too_large = image.width * image.height > MAX_IMAGE_PIXELS
        if not too_large:
            image.load()
    except Image.DecompressionBombError:
        too_large = True
    except Exception as e:
        raise InvalidImageError("The file is not a valid PNG or JPG image.") from e
    if too_large:
        raise InvalidImageError(f"The image is larger than {MAX_IMAGE_PIXELS / 1e6:g} megapixels.")

    if image.mode.startswith("I"):
        # 16-bit greyscale: convert("RGB") would clip nearly everything to white, so rescale
        pixels = np.asarray(image, dtype=np.float32)
        low, high = pixels.min(), pixels.max()
        scaled = (pixels - low) / max(high - low, 1) * 255
        image = Image.fromarray(scaled.round().astype(np.uint8))

    # Apply the EXIF rotation, because the browser shows the original that way
    return ImageOps.exif_transpose(image).convert("RGB")

# Small CNN used to exercise the pipeline until trained models exist
class MedicalCNN(nn.Module):
    def __init__(self, num_classes=3):
        super().__init__()
        # 3 conv layers, the last conv layer is the target layer for Grad-CAM
        self.conv1 = nn.Conv2d(3, 16, kernel_size=3, padding=1)
        self.conv2 = nn.Conv2d(16, 32, kernel_size=3, padding=1)
        self.conv3 = nn.Conv2d(32, 64, kernel_size=3, padding=1) # Target layer
        
        self.pool = nn.MaxPool2d(2, 2)
        self.adaptive_pool = nn.AdaptiveAvgPool2d((7, 7))
        
        self.fc1 = nn.Linear(64 * 7 * 7, 128)
        self.fc2 = nn.Linear(128, num_classes)
        
    def forward(self, x):
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        x = F.relu(self.conv3(x)) # Activation map of last conv layer
        x = self.adaptive_pool(x)
        x = torch.flatten(x, 1)
        x = F.relu(self.fc1(x))
        x = self.fc2(x)
        return x

# Grad-CAM implementation using robust tensor hooks
class GradCAMHook:
    def __init__(self, model, target_layer):
        self.model = model
        self.target_layer = target_layer
        self.activations = None
        self.gradients = None
        self.hook = None

    def register_hooks(self):
        # Forward hook saves activations and registers a hook on them to capture gradients
        def forward_hook_fn(module, input, output):
            self.activations = output.detach()
            def backward_hook_fn(grad):
                self.gradients = grad.detach()
            output.register_hook(backward_hook_fn)
            
        self.hook = self.target_layer.register_forward_hook(forward_hook_fn)

    def remove_hooks(self):
        if self.hook:
            self.hook.remove()

    def generate_heatmap(self, input_tensor, class_idx):
        self.model.eval()
        self.model.zero_grad()
        
        # Forward pass
        output = self.model(input_tensor)
        score = output[0, class_idx]
        
        # Backward pass
        score.backward()
        
        if self.gradients is None or self.activations is None:
            # Fallback if gradient computation failed
            return np.zeros((input_tensor.shape[2], input_tensor.shape[3]), dtype=np.float32), output.detach()
            
        gradients = self.gradients[0] # Shape: [64, H, W]
        activations = self.activations[0] # Shape: [64, H, W]
        
        # Global average pool gradients
        weights = torch.mean(gradients, dim=(1, 2), keepdim=True)
        
        # Weight the activation channels
        weighted_activations = weights * activations
        heatmap = torch.sum(weighted_activations, dim=0)
        
        # Apply ReLU to focus on positive contributions
        heatmap = torch.clamp(heatmap, min=0)
        
        # Normalize
        max_val = torch.max(heatmap)
        if max_val > 0:
            heatmap = heatmap / max_val
            
        return heatmap.cpu().numpy(), output.detach()

# Helper to process image input and generate prediction/overlay
def run_pytorch_inference(image_bytes: bytes, modality: str):
    classes = SCAN_CLASSES[modality]
    num_classes = len(classes)
    
    # Instantiate the model with correct class sizing
    model = MedicalCNN(num_classes=num_classes)
    
    # There is no trained checkpoint yet: the weights are random, so predictions have no
    # medical meaning. Seeding from the image only makes repeat runs give the same output.
    torch.manual_seed(sum(image_bytes) % 1000)
    for m in model.modules():
        if isinstance(m, (nn.Conv2d, nn.Linear)):
            nn.init.orthogonal_(m.weight)
            
    target_layer = model.conv3
    gcam = GradCAMHook(model, target_layer)
    gcam.register_hooks()
    
    # Convert image bytes to PIL and preprocess
    pil_image = load_image(image_bytes)
    original_size = pil_image.size # (width, height)
    
    # Preprocess tensor
    img_resized = pil_image.resize((224, 224))
    img_np = np.array(img_resized, dtype=np.float32) / 255.0
    input_tensor = torch.tensor(img_np).permute(2, 0, 1).unsqueeze(0) # [1, 3, 224, 224]
    input_tensor.requires_grad_()
    
    # Forward and Backward passes for Grad-CAM
    # We choose the class index with highest score
    model.eval()
    with torch.enable_grad():
        output = model(input_tensor)
        probabilities = F.softmax(output, dim=1)[0]
        max_idx = torch.argmax(probabilities).item()
        
        heatmap, _ = gcam.generate_heatmap(input_tensor, max_idx)
        
    gcam.remove_hooks()
    
    # Format probabilities
    class_probabilities = []
    for idx, class_name in enumerate(classes):
        class_probabilities.append({
            "class_name": class_name,
            "score": float(probabilities[idx].item())
        })
        
    # Sort descending
    class_probabilities.sort(key=lambda x: x["score"], reverse=True)
    top_prediction = class_probabilities[0]
    
    # Process original image to Base64
    buffered = io.BytesIO()
    pil_image.save(buffered, format="JPEG")
    orig_base64 = "data:image/jpeg;base64," + base64.b64encode(buffered.getvalue()).decode('utf-8')
    
    # Upscale heatmap to original image size
    heatmap_resized = cv2.resize(heatmap, original_size)
    heatmap_u8 = np.uint8(255 * heatmap_resized)
    
    # Apply JET colormap using OpenCV
    heatmap_color = cv2.applyColorMap(heatmap_u8, cv2.COLORMAP_JET)
    
    # Convert OpenCV image to PIL
    heatmap_rgb = cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB)
    heatmap_pil = Image.fromarray(heatmap_rgb)
    
    # Save Heatmap to Base64
    buffered_hm = io.BytesIO()
    heatmap_pil.save(buffered_hm, format="JPEG")
    hm_base64 = "data:image/jpeg;base64," + base64.b64encode(buffered_hm.getvalue()).decode('utf-8')
    
    explanation = (
        "This model has not been trained, so the prediction and heatmap have no medical meaning. "
        "The heatmap shows which areas influenced a randomly initialised network."
    )
    
    return {
        "modality": modality,
        "prediction_class": top_prediction["class_name"],
        "confidence": top_prediction["score"],
        "model_type": MODEL_NAME,
        "class_probabilities": class_probabilities,
        "original_image_base64": orig_base64,
        "heatmap_image_base64": hm_base64,
        "model_explanation": explanation
    }
