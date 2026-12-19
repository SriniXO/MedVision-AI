import { HeartPulse, Bone, Footprints, AlignCenterVertical, Smile, Scan } from 'lucide-react';

// Keep ids and findings in step with XRAY_CLASSES in backend/app/models.py
export const XRAY_TYPES = [
  { id: 'chest_xray', label: 'Chest X-ray', findings: 'Pneumonia, Tuberculosis', icon: HeartPulse },
  { id: 'bone_xray', label: 'Limb Bone X-ray', findings: 'Fracture', icon: Bone },
  { id: 'knee_xray', label: 'Knee X-ray', findings: 'Osteoarthritis', icon: Footprints },
  { id: 'spine_xray', label: 'Spine X-ray', findings: 'Vertebral Fracture, Scoliosis', icon: AlignCenterVertical },
  { id: 'dental_xray', label: 'Dental X-ray', findings: 'Caries, Periapical Lesion, Impacted Tooth', icon: Smile },
  { id: 'abdominal_xray', label: 'Abdominal X-ray', findings: 'Bowel Obstruction, Kidney Stones', icon: Scan },
];

export const getXrayLabel = (id) => XRAY_TYPES.find((type) => type.id === id)?.label ?? id;
