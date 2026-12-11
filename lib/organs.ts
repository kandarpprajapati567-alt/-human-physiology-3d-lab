import { Heart, Wind, Bean, ScanFace } from "lucide-react";

export type OrganKey = "heart" | "lungs" | "kidney" | "skin";

export const organs = {
  heart: {
    label: "Heart",
    subtitle: "Cardiovascular",
    title: "The human heart",
    icon: Heart,
    overview: "A muscular, four-chambered pump that maintains blood circulation through the pulmonary and systemic circuits.",
    role: "Blood circulation",
    location: "Middle mediastinum · thoracic cavity",
    processTitle: "The cardiac cycle",
    process: "The ventricles contract during systole to eject blood. During diastole, the chambers relax and fill. The simplified teaching animation below illustrates these phases; it is not a patient-specific or research-grade biomechanical model.",
    structures: [
      { id: "right-atrium", name: "Right atrium", description: "The wall of the right atrium, the chamber that receives systemic venous return.", function: "Receives deoxygenated blood from the superior and inferior venae cavae and coronary sinus, then passes it through the tricuspid valve to the right ventricle.", note: "The mesh represents the atrial wall. The inferior vena cava and coronary sinus are not separately modelled." },
      { id: "left-atrium", name: "Left atrium", description: "The wall of the left atrium, the chamber receiving pulmonary venous return.", function: "Receives oxygenated blood from the pulmonary veins and passes it through the mitral valve to the left ventricle.", note: "The mesh represents the atrial wall. Pulmonary veins are not included in this model." },
      { id: "ventricular-wall", name: "Ventricular wall", description: "The muscular wall surrounding the right and left ventricular cavities.", function: "Generates the pressure required to eject blood into the pulmonary trunk and aorta.", note: "The source dataset combines both ventricular walls in one selectable mesh; they cannot be isolated separately." },
      { id: "right-ventricle", name: "Right ventricular cavity", description: "The interior space of the right ventricle.", function: "Receives blood from the right atrium and pumps it through the pulmonary valve into the pulmonary trunk.", note: "This is a surface representing the cavity space, not ventricular muscle tissue." },
      { id: "left-ventricle", name: "Left ventricular cavity", description: "The interior space of the left ventricle.", function: "Receives blood from the left atrium and ejects it through the aortic valve into the aorta.", note: "This is a surface representing the cavity space, not ventricular muscle tissue." },
      { id: "ascending-aorta", name: "Ascending aorta", description: "The initial segment of the aorta arising from the left ventricle.", function: "Carries oxygenated blood away from the heart toward the aortic arch and systemic circulation.", note: "Only the ascending segment is included." },
      { id: "aortic-arch", name: "Aortic arch", description: "The curved segment connecting the ascending and descending aorta.", function: "Distributes blood toward the head, neck and upper limbs through its branches.", note: "The arch is included; its branch vessels and descending aorta are not separately modelled." },
      { id: "pulmonary-trunk", name: "Pulmonary trunk", description: "The large vessel arising from the right ventricular outflow tract.", function: "Carries deoxygenated blood toward the right and left pulmonary arteries and lungs.", note: "The pulmonary trunk is included; its left and right arterial branches are not." },
      { id: "superior-vena-cava", name: "Superior vena cava", description: "A large systemic vein entering the superior aspect of the right atrium.", function: "Returns deoxygenated blood from the head, neck, upper limbs and upper thorax to the right atrium.", note: "The inferior vena cava is not included." },
      { id: "left-coronary", name: "Left coronary artery", description: "The left coronary arterial tree on the surface of the heart.", function: "Supplies oxygenated blood to much of the left myocardium and parts of the interventricular septum.", note: "Small branches are simplified and grouped into one selectable structure." },
      { id: "right-coronary", name: "Right coronary artery", description: "The right coronary arterial tree on the surface of the heart.", function: "Supplies the right atrium and portions of the ventricles and conduction system.", note: "Small branches are simplified and grouped into one selectable structure." }
    ]
  },
  lungs: { label: "Lungs", subtitle: "Respiratory", title: "The human lungs", icon: Wind, overview: "Respiratory anatomy module in development.", role: "Gas exchange", location: "Thoracic cavity", processTitle: "Ventilation & gas exchange", process: "This module will be enabled after its anatomical mesh and respiratory simulation are verified.", structures: [] },
  kidney: { label: "Kidney", subtitle: "Urinary", title: "The human kidney", icon: Bean, overview: "Renal anatomy module in development.", role: "Filtration & balance", location: "Posterior abdomen", processTitle: "Urine formation", process: "This module will be enabled after its anatomical mesh and renal simulation are verified.", structures: [] },
  skin: { label: "Skin", subtitle: "Integumentary", title: "The human skin", icon: ScanFace, overview: "Integumentary anatomy module in development.", role: "Protection & regulation", location: "Body surface", processTitle: "Thermoregulation", process: "This module will be enabled after its anatomical mesh and thermoregulation simulation are verified.", structures: [] }
} as const;
