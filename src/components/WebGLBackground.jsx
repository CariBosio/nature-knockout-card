import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Fragment shader
const FRAGMENT_SHADER = `
  uniform float progress;
  uniform float intensity;
  uniform sampler2D texture1;
  uniform sampler2D texture2;
  uniform vec4 resolution;
  varying vec2 vUv;

  void main() {
    vec2 newUV = (vUv - vec2(0.5)) * resolution.zw + vec2(0.5);

    vec4 d1 = texture2D(texture1, newUV);
    vec4 d2 = texture2D(texture2, newUV);

    float displace1 = (d1.r + d1.g + d1.b) * 0.33;
    float displace2 = (d2.r + d2.g + d2.b) * 0.33;

    vec4 t1 = texture2D(texture1, vec2(newUV.x, newUV.y + progress * (displace2 * intensity)));
    vec4 t2 = texture2D(texture2, vec2(newUV.x, newUV.y + (1.0 - progress) * (displace1 * intensity)));

    gl_FragColor = mix(t1, t2, progress);
  }
`;

const WebGLBackground = forwardRef(function WebGLBackground(
  { images, intensity = 0.3, className },
  ref
) {
  const containerRef = useRef(null);
  const stateRef = useRef({
    material: null,
    textures: [],
    current: 0,
  });

  // Exponemos el método para sincronizar con el timeline de GSAP
  useImperativeHandle(ref, () => ({
    prepareTransition(nextIndex) {
      const { material, textures } = stateRef.current;
      if (!material || !textures[nextIndex]) return null;

      material.uniforms.texture2.value = textures[nextIndex];
      material.uniforms.progress.value = 0;

      // Devolvemos el uniform progress para que GSAP lo anime
      return material.uniforms.progress;
    },
    finishTransition(nextIndex) {
      const { material, textures } = stateRef.current;
      if (!material || !textures[nextIndex]) return;

      material.uniforms.texture1.value = textures[nextIndex];
      material.uniforms.progress.value = 0;
      stateRef.current.current = nextIndex;
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !images.length) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.001, 1000);
    camera.position.set(0, 0, 2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0f172a, 1);
    container.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const material = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        progress: { value: 0 },
        intensity: { value: intensity },
        texture1: { value: null },
        texture2: { value: null },
        resolution: { value: new THREE.Vector4() },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
    });

    const geometry = new THREE.PlaneGeometry(1, 1, 2, 2);
    const plane = new THREE.Mesh(geometry, material);
    scene.add(plane);

    stateRef.current.material = material;

    let rafId = null;
    let isDisposed = false;
    const loadedTextures = [];

    const resize = () => {
      const width = container.offsetWidth || window.innerWidth;
      const height = container.offsetHeight || window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;

      const baseTex = loadedTextures[0];
      if (baseTex?.image?.width) {
        const imageAspect = baseTex.image.height / baseTex.image.width;
        let a1;
        let a2;
        if (height / width > imageAspect) {
          a1 = (width / height) * imageAspect;
          a2 = 1;
        } else {
          a1 = 1;
          a2 = height / width / imageAspect;
        }
        material.uniforms.resolution.value.set(width, height, a1, a2);
      }

      const dist = camera.position.z;
      camera.fov = 2 * (180 / Math.PI) * Math.atan(1 / (2 * dist));
      plane.scale.set(camera.aspect, 1, 1);
      camera.updateProjectionMatrix();
    };

    const renderLoop = () => {
      if (isDisposed) return;
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderLoop);
    };

    Promise.all(
      images.map(
        (url, i) =>
          new Promise((resolve) => {
            loader.load(
              url,
              (tex) => {
                tex.minFilter = THREE.LinearFilter;
                loadedTextures[i] = tex;
                resolve(tex);
              },
              undefined,
              () => resolve(null)
            );
          })
      )
    ).then(() => {
      if (isDisposed) return;
      stateRef.current.textures = loadedTextures;
      material.uniforms.texture1.value = loadedTextures[0];
      material.uniforms.texture2.value = loadedTextures[1] || loadedTextures[0];
      resize();
      renderLoop();
    });

    window.addEventListener('resize', resize);

    return () => {
      isDisposed = true;
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
      loadedTextures.forEach((tex) => tex?.dispose());
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [images, intensity]);

  return <div ref={containerRef} className={className} />;
});

export default WebGLBackground;