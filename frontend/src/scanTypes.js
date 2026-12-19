import { HeartPulse, Bone, Footprints, AlignCenterVertical, Smile, Scan, Brain, Fingerprint, Eye } from 'lucide-react';

// Keep ids and findings in step with SCAN_CLASSES in backend/app/models.py
export const SCAN_TYPES = [
  { id: 'chest_xray', label: 'Chest X-ray', findings: 'Pneumonia, Tuberculosis', icon: HeartPulse },
  { id: 'bone_xray', label: 'Limb Bone X-ray', findings: 'Fracture', icon: Bone },
  { id: 'knee_xray', label: 'Knee X-ray', findings: 'Osteoarthritis', icon: Footprints },
  { id: 'spine_xray', label: 'Spine X-ray', findings: 'Vertebral Fracture, Scoliosis', icon: AlignCenterVertical },
  { id: 'dental_xray', label: 'Dental X-ray', findings: 'Caries, Periapical Lesion, Impacted Tooth', icon: Smile },
  { id: 'abdominal_xray', label: 'Abdominal X-ray', findings: 'Bowel Obstruction, Kidney Stones', icon: Scan },
  { id: 'brain_mri', label: 'Brain MRI', findings: 'Glioma, Meningioma, Pituitary Tumor', icon: Brain },
  { id: 'skin_lesion', label: 'Skin Lesion', findings: 'Melanoma, Basal Cell Carcinoma, Nevus (benign)', icon: Fingerprint },
  { id: 'retinal_image', label: 'Retinal Scan', findings: 'Severe or Mild Diabetic Retinopathy', icon: Eye },
];

export const getScanLabel = (id) => SCAN_TYPES.find((type) => type.id === id)?.label ?? id;

// The normal or benign result of each scan type. A nevus is a benign mole.
const NORMAL_RESULTS = new Set(['Normal', 'No Tumor', 'Nevus', 'Normal Retina']);

export const isNormalResult = (predictionClass) => NORMAL_RESULTS.has(predictionClass);
