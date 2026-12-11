# Anatomica — Human Physiology 3D Lab

An interactive, mobile-friendly physiology learning environment built around real anatomical reference meshes and organ-specific teaching simulations. The application currently contains four enabled organ modules: heart, lungs, kidneys and skin.

## Verified organ modules

### Heart
- 31 selectable anatomical mesh groups.
- Individual atrial/ventricular structures, great vessels, valve leaflets and cusps, papillary muscle groups and selected pulmonary veins/IVC segments.
- Three-phase cardiac-cycle teaching animation with adjustable heart rate, mild ventricular/atrial wall deformation and illustrative valve-leaflet flex.
- Cardiac output calculator: heart rate × stroke volume.
- ECG teaching trace with P/QRS/T labels.
- Phase-based valve-state explanations and animated blood-pathway particles through the venae cavae, right heart, pulmonary veins, left heart and aorta. These paths are schematic overlays derived from anatomical mesh bounds, not lumen-traced flow.

### Lungs
- 15 selectable mesh groups: five lung lobes, trachea, right/left main bronchi, pulmonary arteries and veins, and an alveolar inset.
- Illustrative inspiration/expiration expansion with adjustable respiratory rate.
- Minute ventilation and alveolar ventilation calculators using an assumed 150 mL anatomical dead space.
- Airflow pathway and alveolar gas-exchange explanation.

### Kidneys
- 10 selectable mesh groups: right/left kidneys, renal arteries, ureters, urinary bladder, urethra, kidney cross-section and nephron inset.
- Adjustable GFR, renal plasma flow and urine-flow teaching inputs.
- Filtration fraction, daily filtrate, estimated reabsorption and daily urine output calculations.
- Nephron pathway explanation.

### Skin
- 2 selectable mesh groups: BodyParts3D skin surface and a skin cross-section inset.
- Adjustable ambient temperature.
- Illustrative sweat-rate and cutaneous-vasodilation response indicators.
- Epidermis, dermis, hypodermis and appendage explanations.

## Interaction and verification

- Touch/mouse orbit, zoom, automatic rotation, selection isolation and camera reset.
- Searchable anatomical structure list with function and model-scope notes.
- Visible Test model control checks every expected mesh group and reports loaded/missing groups.
- Desktop and 390 px mobile browser smoke tests passed for all four modules. All five GLB assets returned HTTP 200; model tests passed 31/31, 15/15, 10/10 and 2/2 respectively; no JavaScript console errors or mobile horizontal overflow were observed.
- npm run build passes. npm audit reports no known vulnerabilities.

## Run locally

Requires Node.js 20.9+ (Node 22 recommended).

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Technology

Next.js 15, React 19, TypeScript, Three.js, React Three Fiber and Drei.

## Anatomical assets and licences

- BodyParts3D 4.0 assets are derived from the Database Center for Life Science (DBCLS) dataset under CC BY 4.0.
- Mint cross-section/microstructure insets are published under CC0 1.0.
- Per-model source URLs, licences, file sizes, SHA-256 hashes and structure mappings are recorded in public/models/manifest.json and public/models/ATTRIBUTION.md.
- Changes include anatomical grouping, coordinate conversion, recentering/scaling, mesh conversion, recomputed normals and display-material adjustments. DBCLS does not endorse this application.

## Educational scope and limitations

This is a learning aid, not a clinical atlas, diagnostic tool or patient-specific simulator.

- Heart deformation, valve-leaflet flex and cardiac-cycle timing are illustrative, not validated myocardial biomechanics or hinge mechanics. Animated blood particles follow schematic paths between anatomical mesh bounds; they are not lumen-traced and do not solve fluid dynamics, pressure, velocity, turbulence or regurgitation. The ECG is synthetic, not a measured tracing, and electrophysiology is not solved.
- Lung expansion is a subtle illustrative animation, not a pressure-driven or fluid-dynamics simulation. The alveolar inset is not to scale. Ventilation values are calculations from user-selected inputs, not measured pulmonary function.
- Kidney cross-section and nephron models are illustrative, not-to-scale integrated meshes. The renal calculator does not simulate segment-specific transport, hormonal feedback or individual nephron physiology.
- Skin cross-section is an integrated mesh; epidermis, dermis, hypodermis and appendages are explained but not individually selectable. Sweat and vasodilation responses are illustrative and not validated predictions.
- Source datasets may contain missing or incorrect representations. Read the model-scope notes in the interface and the attribution file before redistributing assets.

Additional organ systems may be added after their anatomical sources and simulations are separately reviewed and tested.