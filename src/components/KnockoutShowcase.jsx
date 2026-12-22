import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import styles from './KnockoutShowcase.module.css';

const SLIDES = [
  {
    id: 'oceans',
    letter: 'O',
    title: 'OCEANS',
    description:
      'Oceans are vast bodies of saltwater covering most of the Earth. They support marine life and help regulate the global climate.',
    image:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'forest',
    letter: 'F',
    title: 'FOREST',
    description:
      'Forests are large areas covered with trees and vegetation. They provide habitats for wildlife and help maintain ecological balance.',
    image:
      'https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'river',
    letter: 'R',
    title: 'RIVER',
    description:
      'Rivers are natural flowing bodies of freshwater. They provide water for people, agriculture, and wildlife.',
    image:
      'https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?auto=format&fit=crop&w=1920&q=85',
  },
  {
    id: 'mountain',
    letter: 'M',
    title: 'MOUNTAIN',
    description:
      'Mountains are large natural elevations of the Earth’s surface. They are known for their beautiful landscapes and diverse wildlife.',
    image:
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1920&q=85',
  },
];

export default function KnockoutShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const stageRef = useRef(null);
  const bgRefs = useRef([]);
  const cardRefs = useRef([]);
  const activeIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const wheelLockRef = useRef(0);
  const touchStartXRef = useRef(null);

  // Estado inicial: solo el slide 0 visible y centrado
  useEffect(() => {
    SLIDES.forEach((_, idx) => {
      const bg = bgRefs.current[idx];
      const card = cardRefs.current[idx];

      if (bg) {
        gsap.set(bg, {
          opacity: idx === 0 ? 1 : 0,
          zIndex: idx === 0 ? 2 : 1,
        });
      }

      if (card) {
        gsap.set(card, {
          x: 0,
          z: 0,
          rotateY: 0,
          scale: 1,
          zIndex: idx === 0 ? 3 : 1,
          autoAlpha: idx === 0 ? 1 : 0,
          transformOrigin: 'center center',
        });
      }
    });
  }, []);

  const goToSlide = useCallback((nextIndex, forcedDir) => {
    const prevIndex = activeIndexRef.current;
    if (nextIndex === prevIndex || isAnimatingRef.current) return;

    isAnimatingRef.current = true;
    const dir = forcedDir ?? (nextIndex > prevIndex ? 1 : -1);

    const prevBg = bgRefs.current[prevIndex];
    const nextBg = bgRefs.current[nextIndex];
    const prevCard = cardRefs.current[prevIndex];
    const nextCard = cardRefs.current[nextIndex];

    const stageW = stageRef.current?.clientWidth || window.innerWidth;
    const cardW = prevCard?.offsetWidth || stageW * 0.78;
    // Parametros medidos cuadro a cuadro sobre el video de referencia:
    // - depthZ = -25% del ancho de la card mantiene el borde cercano <= 100% (nunca salta hacia la cara)
    // - tiltDeg = 26° con perspectiva ~1500px reproduce exactamente el taper 1.00 -> 1.15 -> 1.28
    // - travel mantiene la separacion constante (~34%) entre ambas cards durante el cruce
    const depthZ = -Math.round(cardW * 0.25);
    const travel = stageW * 0.68 + cardW * 0.5;
    const tiltDeg = 26;
    const duration = 1.5;
    const ease = 'power2.inOut';

    // Estado inicial de la card entrante: entra desde la derecha suavemente inclinada en 3D
    gsap.set(nextCard, {
      x: dir * travel,
      z: depthZ,
      rotateY: dir * tiltDeg,
      scale: 0.96,
      autoAlpha: 1,
      zIndex: 3,
      transformOrigin: 'center center',
    });

    gsap.set(prevCard, {
      x: 0,
      z: 0,
      rotateY: 0,
      scale: 1,
      autoAlpha: 1,
      zIndex: 2,
      transformOrigin: 'center center',
    });

    // Fondo anterior permanece en opacity: 1 debajo mientras el nuevo sube 0 -> 1
    // Esto evita el oscurecimiento intermedio y reproduce el morph/dissolve luminoso de PowerPoint
    gsap.set(prevBg, { opacity: 1, zIndex: 1 });
    gsap.set(nextBg, { opacity: 0, zIndex: 2 });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(prevCard, {
          autoAlpha: 0,
          x: 0,
          z: 0,
          rotateY: 0,
          scale: 1,
          zIndex: 1,
        });
        gsap.set(prevBg, { opacity: 0, zIndex: 1 });
        gsap.set(nextBg, { opacity: 1, zIndex: 2 });
        gsap.set(nextCard, {
          autoAlpha: 1,
          x: 0,
          z: 0,
          rotateY: 0,
          scale: 1,
          zIndex: 3,
        });

        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
        isAnimatingRef.current = false;
      },
    });

    // 1. Fondo fijo con dissolve/morph puro sin perdida de brillo (prevBg=1 debajo, nextBg 0->1)
    tl.to(nextBg, { opacity: 1, duration, ease }, 0);

    // 2. Card saliente: deslizamiento continuo y sutil en 3D hacia el lateral
    tl.to(
      prevCard,
      {
        x: -dir * travel,
        z: depthZ,
        rotateY: -dir * tiltDeg,
        scale: 0.96,
        duration,
        ease,
      },
      0
    );

    // 3. Card entrante: entra en sintonia constante y se nivela suavemente en el centro
    tl.to(
      nextCard,
      {
        x: 0,
        z: 0,
        rotateY: 0,
        scale: 1,
        duration,
        ease,
      },
      0
    );

    setActiveIndex(nextIndex);
  }, []);

  const handleNext = useCallback(() => {
    goToSlide((activeIndexRef.current + 1) % SLIDES.length, 1);
  }, [goToSlide]);

  const handlePrev = useCallback(() => {
    goToSlide((activeIndexRef.current - 1 + SLIDES.length) % SLIDES.length, -1);
  }, [goToSlide]);

  // Navegacion con teclado
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        handleNext();
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  // Autoplay opcional para ver el loop continuo igual al video
  useEffect(() => {
    if (!isAutoPlaying) return undefined;
    const timer = window.setInterval(() => {
      handleNext();
    }, 2700);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, handleNext]);

  // Rueda del mouse
  const handleWheel = useCallback(
    (e) => {
      const now = Date.now();
      if (now - wheelLockRef.current < 900 || isAnimatingRef.current) return;
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 18) return;

      wheelLockRef.current = now;
      if (delta > 0) handleNext();
      else handlePrev();
    },
    [handleNext, handlePrev]
  );

  // Gestos tactiles (swipe horizontal)
  const handleTouchStart = useCallback((e) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  }, []);

  const handleTouchEnd = useCallback(
    (e) => {
      if (touchStartXRef.current === null) return;
      const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
      const diff = touchStartXRef.current - endX;
      touchStartXRef.current = null;

      if (Math.abs(diff) < 40) return;
      if (diff > 0) handleNext();
      else handlePrev();
    },
    [handleNext, handlePrev]
  );

  return (
    <section
      ref={stageRef}
      className={styles.stage}
      aria-label="Nature Knockout Showcase"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Fondos fijos con crossfade suave */}
      <div className={styles.bgLayer}>
        {SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            ref={(el) => {
              bgRefs.current[idx] = el;
            }}
            src={slide.image}
            alt={slide.title}
            className={styles.bgImage}
          />
        ))}
      </div>

      {/* Cards 3D con efecto Galeria animadas con GSAP */}
      <div className={styles.cardsLayer}>
        {SLIDES.map((slide, idx) => {
          const maskId = `cardCutoutMask-${slide.id}`;
          const gradId = `cardSurfaceGrad-${slide.id}`;

          return (
            <div
              key={slide.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className={styles.cardWrapper}
              data-active={idx === activeIndex}
            >
              <div className={styles.cardInner}>
                <svg
                  className={styles.cardSvg}
                  viewBox="0 0 900 460"
                  preserveAspectRatio="xMidYMid meet"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="rgba(255, 255, 255, 0.74)" />
                      <stop offset="100%" stopColor="rgba(255, 255, 255, 0.68)" />
                    </linearGradient>

                    <mask id={maskId}>
                      <rect
                        x="0"
                        y="0"
                        width="900"
                        height="460"
                        rx="62"
                        ry="62"
                        fill="white"
                      />
                      <text
                        x="648"
                        y="384"
                        textAnchor="middle"
                        fill="black"
                        className={styles.cutoutLetter}
                      >
                        {slide.letter}
                      </text>
                    </mask>
                  </defs>

                  <rect
                    x="0"
                    y="0"
                    width="900"
                    height="460"
                    rx="62"
                    ry="62"
                    fill={`url(#${gradId})`}
                    mask={`url(#${maskId})`}
                  />
                </svg>

                <div className={styles.textContent}>
                  <h1 className={styles.title}>{slide.title}</h1>
                  <p className={styles.description}>{slide.description}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controles inferiores */}
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.navBtn}
          onClick={handlePrev}
          aria-label="Anterior"
        >
          ‹
        </button>

        <div className={styles.dots} role="tablist" aria-label="Seleccionar slide">
          {SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={slide.title}
              className={styles.dot}
              data-active={activeIndex === idx}
              onClick={() => goToSlide(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          className={styles.navBtn}
          onClick={handleNext}
          aria-label="Siguiente"
        >
          ›
        </button>

        <button
          type="button"
          className={styles.playBtn}
          onClick={() => setIsAutoPlaying((prev) => !prev)}
          aria-pressed={isAutoPlaying}
          aria-label={isAutoPlaying ? 'Pausar reproducción automática' : 'Reproducción automática'}
          title={isAutoPlaying ? 'Pausar' : 'Autoplay'}
        >
          {isAutoPlaying ? '❚❚' : '▶'}
        </button>
      </div>
    </section>
  );
}
