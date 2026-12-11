# Anatomica — Human Physiology 3D Lab

An interactive, mobile-friendly learning environment for exploring human anatomy and core physiology.

## Included in the first release
- Interactive 3D conceptual models for the heart, lungs, kidney and skin.
- Rotate, zoom and pan with mouse, touch or trackpad.
- Select anatomical structures to read their description and physiological function.
- Animated model motion with play/pause controls.
- Structure search and responsive layout for phones and desktops.

## Run locally
Requires Node.js 20.9+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Technology
Next.js 15, React 19, TypeScript, Three.js, React Three Fiber and Drei.

## Educational scope
The first-release models are procedural teaching visualizations, not clinical-grade anatomical reconstructions and not to scale. Content is introductory and should be checked against standard BAMS physiology/anatomy references before formal academic or clinical use. Future work can add validated high-detail meshes, labelled cross-sections, quizzes and deeper organ-system simulations.
