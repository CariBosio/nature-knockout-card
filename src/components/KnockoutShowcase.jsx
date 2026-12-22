import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import WebGLBackground from './WebGLBackground';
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

const SLIDE_IMAGES = SLIDES.map((s) => s.image);

export default function KnockoutShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const stageRef = useRef(null);
  const bgWebGLRef = useRef(null);
  const cardRefs = useRef([]);
  const activeIndexRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const wheelLockRef = useRef(0);
  const touchStartXRef = useRef(null);

  // Estado inicial: solo la card 0 visible y centrada
  useEffect(() => {
    SLIDES.forEach((_, idx) => {
      const card = cardRefs.current[idx];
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

    const prevCard = cardRefs.current[prevIndex];
    const nextCard = cardRefs.current[nextIndex];

    const stageW = stageRef.current?.clientWidth || window.innerWidth;
    const cardW = prevCard?.offsetWidth || stageW * 0.78;
    const depthZ = -Math.round(cardW * 0.25);
    const travel = stageW * 0.60 + cardW * 0.5;
    const tiltDeg = 56; //26
    const duration = 1.5;
    const ease = 'power2.inOut';

    // Preparamos la transición WebGL (displacement)
    const bgProgress = bgWebGLRef.current?.prepareTransition(nextIndex);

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

    const tl = gsap.timeline({
      onComplete: () => {
        bgWebGLRef.current?.finishTransition(nextIndex);

        gsap.set(prevCard, {
          autoAlpha: 0,
          x: 0,
          z: 0,
          rotateY: 0,
          scale: 1,
          zIndex: 1,
        });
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

    // 1. Fondo WebGL 
    if (bgProgress) {
      tl.to(bgProgress, { value: 1, duration, ease }, 0);
    }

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

    // 3. Card entrante: entra en sintonía constante y se nivela suavemente en el centro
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

  // Navegación con teclado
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

  // Gestos táctiles (swipe horizontal)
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
      {/* Fondo WebGL con transición de desplazamiento */}
      <WebGLBackground
        ref={bgWebGLRef}
        images={SLIDE_IMAGES}
        intensity={0.3}
        className={styles.bgLayer}
      />

      {/* Cards 3D con efecto Galería animadas con GSAP */}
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