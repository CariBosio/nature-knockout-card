<p align="right">
  <a href="./README.es.md">
    <img src="https://img.shields.io/badge/Idioma-Espa%C3%B1ol-133626?style=for-the-badge" alt="Leer en español" />
  </a>
</p>

<h1 style="display: flex; align-items: center; gap: 10px;">
  <img src="./public/favicon.svg" alt="Nature Knockout Card logo" width="32" />
  <span>Nature Knockout Card</span>
</h1>

Interactive **Lab & Exp** experiment recreating the *knockout text* effect with dynamic SVG masks and 3D horizontal transitions powered by **GSAP**.

## ✨ Features
- **SVG Knockout Effect:** cut-out letters revealing the background landscape through translucent cards.
- **WebGL Shader Transition:** liquid displacement driven by each image's luminance (no external displacement maps), synced to GSAP's `progress`.
- **3D GSAP Transitions:** perspective rotation (`rotateY`), `Z` depth, and smooth horizontal motion between cards.
- **Full Navigation:** buttons, dot indicators, keyboard arrows (`←` / `→`), mouse wheel, touch gestures (*swipe*), and *autoplay* mode.
- **Adaptive Favicon:** single SVG that automatically switches between light mode (`#133626`) and dark mode (`#FFFFFF`).

## 🛠️ Stack
- React + Vite
- Three.js + GLSL Shaders (WebGL)
- GSAP
- CSS Modules + SVG Masks
- Typography: Montserrat & Inter

## 🚀 Installation & Usage
```bash
npm install
npm run dev
```

## 💡 Inspiration & Credits

- Knockout text effect: web recreation of the creative PowerPoint text design demo created by Abdullah AL Azad ([Facebook](https://www.facebook.com/reel/2399960200766497)).
- WebGL background transition: inspired by Demo 5 of WebGL Image Transitions by Codrops ([Codrops Article](https://tympanus.net/codrops/?p=44490) · [GitHub](https://github.com/codrops)).

Developed by Carina Bosio · [GitHub](https://github.com/CariBosio) · [Portfolio](https://carina-bosio-dev.vercel.app/)