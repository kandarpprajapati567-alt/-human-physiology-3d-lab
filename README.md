# Anatomica — Human Physiology 3D Lab

An interactive physiology learning environment. The heart module now uses a real anatomical mesh from BodyParts3D instead of the previous procedural primitive model.

## Current verified scope

- Heart: 31 selectable anatomical mesh groups: 11 base groups plus 20 supplemental structures from the official BodyParts3D PART-OF mesh archive.
- Supplemental anatomy: individual tricuspid and mitral leaflets, aortic and pulmonary valve cusps, four papillary muscle groups, proximal inferior vena cava and proximal segments of all four pulmonary veins.
- Touch/mouse orbit and zoom.
- Select a structure to read its function and the limits of its representation.
- Three-phase cardiac-cycle animation: ventricular systole, passive diastolic filling and atrial systole, with adjustable heart rate. Myocardial and cavity meshes receive radial squeeze, longitudinal shortening and subtle torsion; atria and papillary muscles respond in their respective phases.
- Chamber blood pools visibly fill/empty, and phase-gated dark-red/bright-red particle streams travel between the available chamber and vessel mesh bounds. Valve leaflets/cusps receive a small phase-linked flex.
- Deformation and valve flex are illustrative visual effects, not validated biomechanical or pressure-driven tissue mechanics.
- Phase-based AV/semilunar valve-state teaching, blood-flow route and cardiac conduction pathway explanation.
- ECG teaching trace with P/QRS/T labels paced by the same cycle progress.
- Cardiac output calculator: heart rate × stroke volume.
- Other organ tabs remain visible but disabled until their own anatomical assets and simulations are ready. No placeholder primitive organs are presented as real anatomy.

## Run locally

Requires Node.js 20.9+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Technology

Next.js 15, React 19, TypeScript, Three.js, React Three Fiber and Drei.

## Anatomical asset and licence

The base heart GLB and supplemental heart-components GLB are derived from BodyParts3D 4.0, the Database Center for Life Science (DBCLS), distributed under CC BY 4.0. Both asset hashes, FMA/FJ source mappings, coordinate transform, source archives and required attribution are recorded in `public/models/manifest.json` and `public/models/ATTRIBUTION.md`.

Changes include selection grouping, axis conversion, recentering, scaling, triangulation, recomputed normals, GLB conversion and illustrative display colors. DBCLS does not endorse this application. The source dataset notes that some representations may be missing or incorrect; consult the structure notes in the interface.

## Simulation limitations

The cardiac-cycle display is an educational visualization, not a validated biomechanical model. Atrial and ventricular wall/cavity deformation is illustrative, not measured myocardium mechanics. The displayed cycle uses an approximate teaching split (37.5% ventricular systole, 50% diastole and 12.5% atrial systole); real phase durations vary with heart rate and physiology. Cardiac output is calculated from the user-selected heart rate and stroke volume; neither value is measured from a person. Valve leaflets/cusps are separate static source meshes with a small phase-linked illustrative flex; true hinge pivots, chordal tension and pressure-driven opening are not simulated. The ECG is a synthetic teaching waveform, not a measured tracing or electrophysiology simulation. Blood pools and moving particles are stylized 3D overlays positioned from anatomical mesh bounds. They are not a CFD solver, do not calculate pressure or wall shear, and do not represent measured chamber volumes or clinical predictions.

The 31 selectable groups now include separate valve leaflets/cusps and papillary muscle meshes. The supplemental vascular meshes show only proximal segments of the inferior vena cava and four pulmonary veins, not their complete courses or trees. Interatrial/interventricular septa, chordae tendineae and the cardiac conduction system are not separate 3D meshes in this asset selection and must not be inferred from it.

The valve meshes are static anatomical references; valve opening/closure is represented by phase-based teaching labels, not articulated leaflet mechanics. The papillary muscle deformation is illustrative and does not model chordal tension. The lungs, kidney and skin modules will be enabled only after suitable anatomical meshes and organ-specific simulations are integrated and checked.
