# Humanitor

Minimalist interactive **3D Human Anatomy & Symptom Atlas PWA** built with React, TypeScript, Vite, and Three.js.

## Features

- **Male & Female 3D Models**: Instant switching between male and female anatomical proportions, skeletal dimorphism (pelvis, thorax, brow/jaw), surface contours, and sex-specific reproductive systems.
- **Complete Colorized Multi-System Anatomy**: 59+ selectable 3D structures across 10 body systems — Integumentary (Skin), Skeletal, Muscular, Cardiovascular, Respiratory, Digestive, Nervous, Urinary, Endocrine & Lymphatic, and Reproductive.
- **Bidirectional 3D ↔ Directory Sync**: Click directly on any bone, muscle, or organ in 3D to inspect it, or select any item from the categorized anatomy list to smoothly focus the camera, reveal its layer, and display an anchored 3D callout.
- **Layer Filters & X-Ray Controls**: One-tap presets (**Full Body**, **Skeleton**, **Organs**, **Muscular**, **Nervous**, **Vessels**) plus custom per-system toggles and Skin/Muscle opacity sliders.
- **Symptom Mapping on the 3D Model**: Browse 28 categorized symptoms; selecting any symptom automatically turns outer layers translucent and pulses every affected 3D organ, bone, or nerve directly on the model.
- **Installable Offline-Ready PWA**: Manifest, service worker precaching via `vite-plugin-pwa`, generated icons, and strict security headers.

## Scripts

```bash
npm install
npm run dev       # Start local dev server on http://127.0.0.1:5175
npm run test      # Run Vitest unit & component tests
npm run typecheck # Run strict TypeScript checking
npm run build     # Build production PWA into dist/
npm run preview   # Preview production build on http://127.0.0.1:4175
```
