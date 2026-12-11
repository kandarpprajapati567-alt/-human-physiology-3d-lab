import { Heart, Wind, Bean, ScanFace } from "lucide-react";

export type OrganKey = "heart" | "lungs" | "kidney" | "skin";
export const organs = {
  heart: {
    label:"Heart", subtitle:"Cardiovascular", title:"The human heart",
    icon:Heart,
    overview:"A muscular, four-chambered pump that maintains blood circulation through the pulmonary and systemic circuits.",
    role:"Blood circulation", location:"Thoracic cavity",
    processTitle:"The cardiac cycle",
    process:"Watch the heart contract and relax rhythmically. The chambers fill during diastole and eject blood during systole.",
    structures:[
      {name:"Left ventricle",description:"The thick-walled lower-left chamber of the heart. Its myocardium is especially powerful.",function:"Pumps oxygenated blood into the aorta and onward to the systemic circulation."},
      {name:"Right ventricle",description:"The lower-right chamber with a thinner wall than the left ventricle.",function:"Pumps deoxygenated blood through the pulmonary artery to the lungs."},
      {name:"Left atrium",description:"The upper-left receiving chamber of the heart.",function:"Receives oxygen-rich blood from the pulmonary veins and passes it to the left ventricle."},
      {name:"Right atrium",description:"The upper-right receiving chamber of the heart.",function:"Receives systemic venous blood through the venae cavae."},
      {name:"Aorta",description:"The largest artery, arising from the left ventricle.",function:"Distributes oxygenated blood to the body."},
      {name:"Pulmonary artery",description:"The vessel leaving the right ventricle.",function:"Carries deoxygenated blood to the lungs for gas exchange."},
      {name:"Septum",description:"A muscular partition separating the right and left sides of the heart.",function:"Prevents mixing of oxygenated and deoxygenated blood under normal conditions."},
      {name:"Valves",description:"One-way structures between chambers and at the arterial outlets.",function:"Maintain unidirectional blood flow and prevent backflow."}
    ]
  },
  lungs: {
    label:"Lungs", subtitle:"Respiratory", title:"The human lungs", icon:Wind,
    overview:"A paired, elastic respiratory organ where oxygen enters the blood and carbon dioxide is removed by diffusion.",
    role:"Gas exchange", location:"Thoracic cavity",
    processTitle:"Ventilation & gas exchange",
    process:"The diaphragm contracts and moves downward during inspiration, expanding the thoracic cavity. Oxygen and carbon dioxide diffuse across the alveolar-capillary membrane.",
    structures:[
      {name:"Right lung",description:"The larger lung, divided into superior, middle and inferior lobes.",function:"Contains branching airways and alveoli for gas exchange."},
      {name:"Left lung",description:"Slightly smaller to accommodate the heart; divided into superior and inferior lobes.",function:"Performs gas exchange with a cardiac notch along its medial border."},
      {name:"Trachea",description:"A flexible airway supported by C-shaped cartilaginous rings.",function:"Conducts air from the larynx into the main bronchi."},
      {name:"Primary bronchi",description:"The two main branches of the trachea entering each lung.",function:"Carry air into the right and left lungs."},
      {name:"Bronchioles",description:"Smaller branching airways with smooth muscle in their walls.",function:"Regulate airflow resistance and distribute air toward alveoli."},
      {name:"Alveoli",description:"Microscopic thin-walled air sacs surrounded by pulmonary capillaries.",function:"Primary site of oxygen and carbon dioxide diffusion."},
      {name:"Diaphragm",description:"A dome-shaped skeletal muscle forming the floor of the thoracic cavity.",function:"Main muscle of inspiration; contraction increases thoracic volume."}
    ]
  },
  kidney: {
    label:"Kidney", subtitle:"Urinary", title:"The human kidney", icon:Bean,
    overview:"A bean-shaped organ that filters plasma, regulates fluid and electrolyte balance, and contributes to blood pressure and red-cell regulation.",
    role:"Filtration & balance", location:"Posterior abdomen",
    processTitle:"Urine formation",
    process:"Blood is filtered at the glomerulus. Selective reabsorption returns useful substances to the blood, while secretion adds selected substances to tubular fluid.",
    structures:[
      {name:"Renal cortex",description:"The outer, granular region of the kidney.",function:"Contains renal corpuscles and convoluted tubules; important in filtration and early tubular processing."},
      {name:"Renal medulla",description:"The inner region arranged into renal pyramids.",function:"Contains loops of Henle and collecting ducts that establish the concentration gradient."},
      {name:"Renal pelvis",description:"A funnel-shaped collecting space at the kidney hilum.",function:"Collects urine from major calyces and directs it into the ureter."},
      {name:"Glomerulus",description:"A tuft of fenestrated capillaries within Bowman's capsule.",function:"Filters water and small solutes from blood into the capsular space."},
      {name:"Bowman's capsule",description:"A double-walled cup surrounding the glomerular capillaries.",function:"Collects glomerular filtrate and channels it into the proximal tubule."},
      {name:"Loop of Henle",description:"A U-shaped segment of the nephron extending into the medulla.",function:"Builds the medullary osmotic gradient, helping concentrate urine."},
      {name:"Collecting duct",description:"A terminal tubular pathway receiving fluid from multiple nephrons.",function:"Fine-tunes water reabsorption, influenced by antidiuretic hormone."},
      {name:"Ureter",description:"A muscular tube extending from the renal pelvis to the urinary bladder.",function:"Transports urine by peristaltic contractions."}
    ]
  },
  skin: {
    label:"Skin", subtitle:"Integumentary", title:"The human skin", icon:ScanFace,
    overview:"The body's largest organ and protective interface with the environment, involved in sensation, temperature regulation and barrier function.",
    role:"Protection & regulation", location:"Body surface",
    processTitle:"Thermoregulation",
    process:"When body temperature rises, dermal blood vessels dilate and sweat glands release sweat. Evaporation removes heat and helps cool the body.",
    structures:[
      {name:"Epidermis",description:"The outer, avascular epithelial layer, mainly composed of keratinocytes.",function:"Forms a protective barrier against water loss, pathogens and environmental injury."},
      {name:"Dermis",description:"A connective-tissue layer containing collagen, elastin, vessels, nerves and skin appendages.",function:"Provides strength, elasticity, nourishment to the epidermis and sensory support."},
      {name:"Hypodermis",description:"Subcutaneous tissue beneath the dermis, rich in adipose and loose connective tissue.",function:"Insulates, cushions, stores energy and anchors skin to deeper structures."},
      {name:"Hair follicle",description:"A tubular epidermal invagination extending into the dermis.",function:"Produces and anchors hair; associated with sebaceous glands and arrector pili muscles."},
      {name:"Sweat gland",description:"A coiled tubular gland located in the dermis or deeper tissue.",function:"Secretes sweat for evaporative cooling and minor excretion."},
      {name:"Sebaceous gland",description:"A holocrine gland usually opening into a hair follicle.",function:"Secretes sebum to lubricate and help waterproof skin and hair."},
      {name:"Blood vessels",description:"A network of arteries, veins and capillaries in the dermis and subcutis.",function:"Supply nutrients and participate in heat exchange through vasodilation and vasoconstriction."},
      {name:"Sensory receptors",description:"Specialized nerve endings and receptor structures distributed through skin.",function:"Detect touch, pressure, vibration, temperature and pain."}
    ]
  }
} as const;