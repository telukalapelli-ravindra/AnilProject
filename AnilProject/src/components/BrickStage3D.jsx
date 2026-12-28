import { useCallback, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createBrickAssets } from './createBrickAssets';
import './BrickStage3D.css';

// Choreography timeline (ms)
const T_EMERGE_END = 440; // Phase 1: Emerge straight from center
const T_FLIP_END = 1600; // Phase 2: Weighted vertical rotation (rotateX end-over-end)
const T_LOCK_END = 2160; // Phase 3: Lock broad FRONT face flat covering 100%+ screen
const T_HOLD_END = 2340; // Brief 180ms tactile hold on the full-screen front brick face
const T_SETTLE_END = 3120; // Phase 4: Pull smoothly back into ambient background showing front

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = (t) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const FOV_DEG = 36;
const OVERSCAN = 1.08;

function computeCoverDistance(fovDeg, aspect, faceW, faceH, near) {
  const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(fovDeg) / 2);
  const dHeight = (faceH * 0.5) / (tanHalfFov * OVERSCAN);
  const dWidth = (faceW * 0.5) / (tanHalfFov * aspect * OVERSCAN);
  return Math.max(Math.min(dHeight, dWidth), near * 1.8);
}

// Target ambient background poses keeping the FRONT face prominently visible in soft ambient light
const getSectionPose = (sectionIndex, isHome, isMobile) => {
  if (!isHome) {
    return {
      x: isMobile ? 0 : 2.1,
      y: -0.25,
      z: -6.4,
      rx: -0.1,
      ry: -0.24,
      rz: 0,
      scale: 0.88,
    };
  }
  switch (sectionIndex) {
    case 0: // Hero — front face clearly displayed on the right behind text
      return {
        x: isMobile ? 0 : 1.72,
        y: isMobile ? -0.58 : -0.02,
        z: isMobile ? -5.8 : -4.55,
        rx: -0.06,
        ry: -0.2,
        rz: 0,
        scale: isMobile ? 0.86 : 1.02,
      };
    case 1: // Bricks
      return {
        x: isMobile ? 0 : 2.15,
        y: -0.18,
        z: -5.4,
        rx: 0.14,
        ry: -0.18,
        rz: 0,
        scale: 0.92,
      };
    case 2: // Steel
      return {
        x: isMobile ? 0 : 2.25,
        y: 0.12,
        z: -5.8,
        rx: -0.18,
        ry: -0.26,
        rz: 0,
        scale: 0.88,
      };
    case 3: // Cement
      return {
        x: isMobile ? 0 : 2.15,
        y: -0.2,
        z: -5.6,
        rx: 0.22,
        ry: -0.16,
        rz: 0,
        scale: 0.9,
      };
    default: // Yard info / Footer
      return {
        x: isMobile ? 0 : 1.95,
        y: -0.38,
        z: -6.4,
        rx: 0.08,
        ry: -0.22,
        rz: 0,
        scale: 0.82,
      };
  }
};

export const BrickStage3D = ({
  introActive,
  introKey,
  activeSection,
  isHome,
  onRevealStart,
  onIntroComplete,
}) => {
  const mountRef = useRef(null);

  const stateRef = useRef({
    introActive,
    introElapsed: 0,
    revealFired: false,
    completeFired: false,
    activeSection,
    isHome,
    mouseX: 0,
    mouseY: 0,
    currPose: { x: 0, y: 0, z: -12, rx: -Math.PI * 2, ry: 0, rz: 0, scale: 0.45 },
  });

  const callbacksRef = useRef({ onRevealStart, onIntroComplete });

  useEffect(() => {
    callbacksRef.current = { onRevealStart, onIntroComplete };
  }, [onRevealStart, onIntroComplete]);

  useEffect(() => {
    stateRef.current.activeSection = activeSection;
    stateRef.current.isHome = isHome;
  }, [activeSection, isHome]);

  useEffect(() => {
    if (introActive) {
      stateRef.current.introActive = true;
      stateRef.current.introElapsed = 0;
      stateRef.current.revealFired = false;
      stateRef.current.completeFired = false;
    } else {
      stateRef.current.introActive = false;
    }
  }, [introActive, introKey]);

  const skipIntro = useCallback(() => {
    const s = stateRef.current;
    if (!s.introActive) return;
    if (!s.revealFired) {
      s.revealFired = true;
      callbacksRef.current.onRevealStart?.();
    }
    if (!s.completeFired) {
      s.completeFired = true;
      s.introActive = false;
      callbacksRef.current.onIntroComplete?.();
    }
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    let scene;
    let camera;
    let brickAssets;
    let pmrem;
    let envRT;
    let rafId = 0;

    try {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const aspect = width / Math.max(height, 1);

      scene = new THREE.Scene();
      scene.background = new THREE.Color('#131209');
      scene.fog = new THREE.FogExp2('#131209', 0.048);

      camera = new THREE.PerspectiveCamera(FOV_DEG, aspect, 0.05, 48);
      camera.position.set(0, 0, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      container.appendChild(renderer.domElement);

      // Realistic studio ambient IBL via RoomEnvironment + PMREM
      pmrem = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.045);
      roomEnv.dispose();
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.72;

      // Balanced studio kiln lighting for realistic matte terracotta depth
      const ambient = new THREE.AmbientLight('#fff4e8', 0.45);
      scene.add(ambient);

      const hemiLight = new THREE.HemisphereLight('#f6ece0', '#383c42', 0.78);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#fff0dc', 2.25);
      keyLight.position.set(3.8, 4.4, 5.8);
      scene.add(keyLight);

      const coolFill = new THREE.DirectionalLight('#dce6f2', 0.68);
      coolFill.position.set(-4.5, -1.2, 4.2);
      scene.add(coolFill);

      const rimLight = new THREE.DirectionalLight('#ffc9a6', 1.45);
      rimLight.position.set(-3.2, 2.8, -4.0);
      scene.add(rimLight);

      brickAssets = createBrickAssets();
      const { brickGroup, dims } = brickAssets;
      scene.add(brickGroup);

      const frontFaceZ = dims.width / 2;
      let coverBrickZ =
        -frontFaceZ -
        computeCoverDistance(FOV_DEG, aspect, dims.length, dims.height, camera.near);

      const onResize = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const nextAspect = w / Math.max(h, 1);
        camera.aspect = nextAspect;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        coverBrickZ =
          -frontFaceZ -
          computeCoverDistance(FOV_DEG, nextAspect, dims.length, dims.height, camera.near);
      };

      const onMouseMove = (e) => {
        stateRef.current.mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
        stateRef.current.mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      };

      const onKeyDown = (e) => {
        if (stateRef.current.introActive && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          skipIntro();
        }
      };

      window.addEventListener('resize', onResize);
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('keydown', onKeyDown);

      let prevTime = performance.now();
      let ambientTime = 0;

      const animate = (now) => {
        const delta = Math.min(Math.max(now - prevTime, 0), 50);
        prevTime = now;
        ambientTime += delta * 0.001;

        const s = stateRef.current;
        const isMobile = window.innerWidth < 900;
        const targetBgPose = getSectionPose(s.activeSection, s.isHome, isMobile);

        if (s.introActive) {
          s.introElapsed += delta;
          const elapsed = s.introElapsed;
          let x = 0;
          let y = 0;
          let z;
          let rx;
          let ry = 0;
          let rz = 0;
          let scale = 1;
          let fogDensity;

          if (elapsed < T_EMERGE_END) {
            // Phase 1: Brick emerges straight from screen center
            const t = easeOutCubic(clamp01(elapsed / T_EMERGE_END));
            z = lerp(-13.2, -6.6, t);
            scale = lerp(0.42, 0.94, t);
            rx = lerp(-Math.PI * 2 + 0.12, -Math.PI * 2 + 0.34, t);
            fogDensity = lerp(0.11, 0.052, t);
          } else if (elapsed < T_FLIP_END) {
            // Phase 2: Pure vertical rotation (end-over-end flip) toward viewer, revealing top frog & front
            const raw = clamp01((elapsed - T_EMERGE_END) / (T_FLIP_END - T_EMERGE_END));
            const t = easeInOutCubic(raw);
            z = lerp(-6.6, coverBrickZ - 2.1, t);
            rx = lerp(-Math.PI * 2 + 0.34, -0.06, t);
            scale = lerp(0.94, 1.0, t);
            fogDensity = lerp(0.052, 0.008, t);
          } else if (elapsed < T_LOCK_END) {
            // Phase 3: Decelerate to dead-flat FRONT face covering 100%+ of viewport
            const raw = clamp01((elapsed - T_FLIP_END) / (T_LOCK_END - T_FLIP_END));
            const t = easeOutQuart(raw);
            z = lerp(coverBrickZ - 2.1, coverBrickZ, t);
            rx = lerp(-0.06, 0, t);
            fogDensity = lerp(0.008, 0, t);
          } else if (elapsed < T_HOLD_END) {
            // Hold ~180ms showcasing the real photographic clay surface
            z = coverBrickZ + 0.008;
            rx = 0;
            fogDensity = 0;
          } else {
            // Phase 4: Reveal UI and pull brick smoothly into background showing its front face
            if (!s.revealFired) {
              s.revealFired = true;
              callbacksRef.current.onRevealStart?.();
            }
            const raw = clamp01((elapsed - T_HOLD_END) / (T_SETTLE_END - T_HOLD_END));
            const t = easeInOutCubic(raw);
            x = lerp(0, targetBgPose.x, t);
            y = lerp(0, targetBgPose.y, t);
            z = lerp(coverBrickZ, targetBgPose.z, t);
            rx = lerp(0, targetBgPose.rx, t);
            ry = lerp(0, targetBgPose.ry, t);
            rz = lerp(0, targetBgPose.rz, t);
            scale = lerp(1, targetBgPose.scale, t);
            fogDensity = lerp(0, 0.042, t);

            if (raw >= 1 && !s.completeFired) {
              s.completeFired = true;
              s.introActive = false;
              s.currPose = { x, y, z, rx, ry, rz, scale };
              callbacksRef.current.onIntroComplete?.();
            }
          }

          // Subtle raking key shift as brick flips vertically
          keyLight.position.set(3.8, 4.4 - Math.sin(clamp01(elapsed / T_LOCK_END) * Math.PI) * 1.4, 5.8);
          scene.fog.density = fogDensity;
          brickGroup.position.set(x, y, z);
          brickGroup.rotation.set(rx, ry, rz);
          brickGroup.scale.setScalar(scale);
        } else {
          // Gentle ambient breathing motion keeping the FRONT of the brick facing the user
          const k = 1 - Math.exp(-delta * 0.004);
          const floatY = Math.sin(ambientTime * 0.6) * 0.05;
          const gentleVertRock = Math.sin(ambientTime * 0.36) * 0.09;
          const gentleHorzRock = Math.cos(ambientTime * 0.25) * 0.06;

          const p = s.currPose;
          p.x = lerp(p.x, targetBgPose.x + s.mouseX * 0.1, k);
          p.y = lerp(p.y, targetBgPose.y - s.mouseY * 0.07 + floatY, k);
          p.z = lerp(p.z, targetBgPose.z, k);
          p.rx = lerp(p.rx, targetBgPose.rx + s.mouseY * 0.09 + gentleVertRock, k);
          p.ry = lerp(p.ry, targetBgPose.ry + s.mouseX * 0.12 + gentleHorzRock, k);
          p.rz = lerp(p.rz, targetBgPose.rz, k);
          p.scale = lerp(p.scale, targetBgPose.scale, k);

          scene.fog.density = lerp(scene.fog.density, 0.042, k);
          keyLight.position.set(3.8, 4.4, 5.8);
          brickGroup.position.set(p.x, p.y, p.z);
          brickGroup.rotation.set(p.rx, p.ry, p.rz);
          brickGroup.scale.setScalar(p.scale);
        }

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(animate);
      };

      rafId = window.requestAnimationFrame(animate);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('mousemove', onMouseMove);
        window.removeEventListener('keydown', onKeyDown);
        brickAssets?.dispose();
        envRT?.dispose();
        pmrem?.dispose();
        if (renderer) {
          renderer.dispose();
          try {
            renderer.forceContextLoss();
          } catch {
            // Context already reclaimed
          }
          renderer.domElement?.remove();
        }
      };
    } catch (err) {
      console.warn('WebGL brick stage unavailable:', err);
      window.setTimeout(skipIntro, 0);
      return undefined;
    }
  }, [skipIntro]);

  const scrimOpacity = introActive ? 0 : isHome && activeSection === 0 ? 0.06 : 0.62;

  return (
    <div
      className={`ssc-stage3d ${introActive ? 'is-intro' : 'is-background'}`}
      aria-hidden={!introActive}
      onClick={introActive ? skipIntro : undefined}
    >
      <div ref={mountRef} className="ssc-stage3d-canvas" />
      <div
        className="ssc-stage3d-scrim"
        style={{ opacity: scrimOpacity }}
        aria-hidden="true"
      />
      {introActive && (
        <>
          <div className="ssc-stage3d-label">
            <span className="title-4">Shri Someshwara Constructions</span>
            <span className="caption-4">Bricks, steel, and cement yard</span>
          </div>
          <button
            type="button"
            className="ssc-stage3d-skip button-xsm"
            onClick={(e) => {
              e.stopPropagation();
              skipIntro();
            }}
          >
            Skip
          </button>
        </>
      )}
    </div>
  );
};
