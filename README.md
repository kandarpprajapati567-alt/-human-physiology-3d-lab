# Anatomica — Human Physiology 3D Lab

An interactive physiology learning environment. The heart module now uses a real anatomical mesh from BodyParts3D instead of the previous procedural primitive model.

## Current verified scope

- Heart: 11 selectable anatomical mesh groups (atria, ventricular wall/cavity surfaces, great vessels and coronary arteries).
- Touch/mouse orbit and zoom.
- Select a structure to read its function and the limits of its representation.
- Simplified cardiac-cycle teaching animation with adjustable heart rate.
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

The heart GLB is derived from BodyParts3D 4.0, the Database Center for Life Science (DBCLS), distributed under CC BY 4.0. The original asset, its SHA-256, source mappings, transformation notes and required attribution are recorded in `public/models/manifest.json` and `public/models/ATTRIBUTION.md`.

Changes include selection grouping, axis conversion, recentering, scaling, triangulation, recomputed normals, GLB conversion and illustrative display colors. DBCLS does not endorse this application. The source dataset notes that some representations may be missing or incorrect; consult the structure notes in the interface.

## Simulation limitations

The cardiac-cycle display is an educational visualization, not a validated biomechanical model. Ventricular wall deformation is deliberately subtle and illustrative. Cardiac output is calculated from the user-selected heart rate and stroke volume; neither value is measured from a person. This release does not solve blood-flow fluid dynamics, intracardiac pressure, valve motion, ECG/electrophysiology or clinical predictions.

The lungs, kidney and skin modules will be enabled only after suitable anatomical meshes and organ-specific simulations are integrated and checked.
