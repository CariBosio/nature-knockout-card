<p align="right">
  <a href="./README.md">
    <img src="https://img.shields.io/badge/Language-English-133626?style=for-the-badge" alt="Read in English" />
  </a>
</p>

<h1 style="display: flex; align-items: center; gap: 10px;">
  <img src="./public/favicon.svg" alt="Nature Knockout Card logo" width="32" />
  <span>Nature Knockout Card</span>
</h1>

Experimento interactivo de **Lab & Exp** que recrea el efecto de *texto calado (knockout)* con máscaras SVG dinámicas y transiciones horizontales 3D sincronizadas con **GSAP**.

## ✨ Características
- **Efecto Knockout en SVG:** letras caladas que revelan el paisaje de fondo a través de tarjetas translúcidas.
- **Transición WebGL con Shaders:** desplazamiento líquido basado en la luminancia de cada imagen (sin mapas de desplazamiento externos), sincronizado al `progress` de GSAP.
- **Transiciones 3D con GSAP:** rotación en perspectiva (`rotateY`), profundidad en `Z` y desplazamiento fluido entre tarjetas.
- **Navegación completa:** botones, indicadores (*dots*), flechas del teclado (`←` / `→`), rueda del mouse, gestos táctiles (*swipe*) y modo *autoplay*.
- **Favicon adaptable:** SVG único que cambia automáticamente entre modo claro (`#133626`) y modo oscuro (`#FFFFFF`).

## 🛠️ Stack
- React + Vite
- Three.js + GLSL Shaders (WebGL)
- GSAP
- CSS Modules + SVG Masks
- Tipografía: Montserrat & Inter

## 🚀 Instalación y uso
```bash
npm install
npm run dev
```

## 💡 Inspiración y créditos
- Efecto de texto calado (Knockout): recreación web de la demostración de diseño creativo en PowerPoint creada por Abdullah AL Azad ([Facebook](https://www.facebook.com/reel/2399960200766497)).

- Transición de fondo WebGL: inspirada en la Demo 5 de WebGL Image Transitions de Codrops ([Artículo de Codrops](https://tympanus.net/codrops/?p=44490) · [GitHub](https://github.com/codrops)).


Desarrollado por Carina Bosio · [GitHub](https://github.com/CariBosio) · [Portfolio](https://carina-bosio-dev.vercel.app/)
