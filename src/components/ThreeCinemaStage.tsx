import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useReducedMotion } from 'motion/react';

/**
 * Full-viewport continuous 3D WebGL Cinema Stage.
 * Drives an interactive 3D anamorphic lens assembly, floating optical glass
 * elements, and volumetric dust particles via scroll progress and mouse parallax.
 * Includes a graceful fallback when WebGL is unavailable or reduced-motion is set.
 */
export const ThreeCinemaStage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = window.innerWidth || 1440;
    const height = window.innerHeight || 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x09090b, 0.048);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    // Cinema Lighting
    const ambient = new THREE.AmbientLight(0x27272a, 1.4);
    scene.add(ambient);

    const amberKey = new THREE.PointLight(0xf59e0b, 26, 30);
    amberKey.position.set(4.5, 3.2, 6.5);
    scene.add(amberKey);

    const cyanRim = new THREE.PointLight(0x38bdf8, 16, 26);
    cyanRim.position.set(-5.5, -2.5, 4.0);
    scene.add(cyanRim);

    const warmBack = new THREE.DirectionalLight(0xfafafa, 0.7);
    warmBack.position.set(0, 5, -5);
    scene.add(warmBack);

    // Sculptural 3D Anamorphic Lens & Optical Rig
    const rig = new THREE.Group();
    scene.add(rig);

    const alloyMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      metalness: 0.88,
      roughness: 0.28,
    });
    const machinedMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      metalness: 0.92,
      roughness: 0.2,
    });
    const amberAccentMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.42,
    });
    const cyanGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.1,
      roughness: 0.08,
      transmission: 0.6,
      transparent: true,
      opacity: 0.38,
    });

    // Outer barrel rings
    const outerBarrelGeo = new THREE.TorusGeometry(2.55, 0.14, 24, 96);
    const outerBarrel = new THREE.Mesh(outerBarrelGeo, alloyMat);
    rig.add(outerBarrel);

    const focusRingGeo = new THREE.TorusGeometry(2.2, 0.07, 18, 96);
    const focusRing = new THREE.Mesh(focusRingGeo, machinedMat);
    focusRing.position.z = 0.38;
    rig.add(focusRing);

    const amberHairlineGeo = new THREE.TorusGeometry(2.05, 0.015, 12, 96);
    const amberHairline = new THREE.Mesh(amberHairlineGeo, amberAccentMat);
    amberHairline.position.z = 0.56;
    rig.add(amberHairline);

    // Multi-element floating optical glass discs
    const discGeo = new THREE.CylinderGeometry(1.75, 1.75, 0.06, 64);
    discGeo.rotateX(Math.PI / 2);
    const frontElement = new THREE.Mesh(discGeo, cyanGlassMat);
    frontElement.position.z = 0.72;
    rig.add(frontElement);

    const rearElement = new THREE.Mesh(discGeo, cyanGlassMat);
    rearElement.scale.setScalar(0.84);
    rearElement.position.z = -0.65;
    rig.add(rearElement);

    // 9-blade precision aperture iris
    const irisGroup = new THREE.Group();
    irisGroup.position.z = 0.15;
    rig.add(irisGroup);
    const bladeGeo = new THREE.BoxGeometry(0.95, 0.22, 0.03);
    const blades: THREE.Mesh[] = [];
    for (let i = 0; i < 9; i++) {
      const blade = new THREE.Mesh(bladeGeo, machinedMat);
      const angle = (i / 9) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 1.35, Math.sin(angle) * 1.35, 0);
      blade.rotation.z = angle + 0.58;
      irisGroup.add(blade);
      blades.push(blade);
    }

    // Floating depth-of-field optical rings at staggered Z
    const depthRings: THREE.Mesh[] = [];
    const depthRingGeo = new THREE.TorusGeometry(3.4, 0.012, 10, 80);
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        depthRingGeo,
        new THREE.MeshBasicMaterial({
          color: i === 1 ? 0xf59e0b : 0x52525b,
          transparent: true,
          opacity: i === 1 ? 0.16 : 0.14,
        })
      );
      ring.position.z = -2.2 - i * 2.0;
      ring.scale.setScalar(1 + i * 0.22);
      scene.add(ring);
      depthRings.push(ring);
    }

    // Atmospheric volumetric dust particles
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf59e0b,
      size: 0.035,
      transparent: true,
      opacity: 0.35,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Track pointer & scroll
    const state = {
      mx: 0,
      my: 0,
      targetMx: 0,
      targetMy: 0,
      scroll: 0,
      targetScroll: 0,
    };

    const onMouseMove = (e: MouseEvent) => {
      state.targetMx = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      state.targetMy = (e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      state.targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const t = clock.getElapsedTime();

      if (!shouldReduceMotion) {
        state.mx += (state.targetMx - state.mx) * 0.06;
        state.my += (state.targetMy - state.my) * 0.06;
        state.scroll += (state.targetScroll - state.scroll) * 0.07;
      } else {
        state.scroll = state.targetScroll;
      }

      const s = state.scroll;

      // Scroll-driven 3D camera & rig choreography across sections:
      // 0.0 (Hero): rig right-of-center, facing slightly left
      // 0.25 (About/Showreel): rig sweeps across center, pulling back
      // 0.55 (Works): deep atmospheric backdrop
      // 0.78 (Process): side-angled optical bench view
      // 1.0 (Contact): centered horizon ring
      const rigX =
        s < 0.25
          ? 2.2 - (s / 0.25) * 3.8
          : s < 0.6
          ? -1.6 + ((s - 0.25) / 0.35) * 3.4
          : 1.8 - ((s - 0.6) / 0.4) * 1.8;

      const rigY = Math.sin(s * Math.PI * 2) * 0.65;
      const rigZ = -Math.sin(s * Math.PI) * 3.2;

      rig.position.set(rigX, rigY, rigZ);
      rig.rotation.y =
        -0.35 + s * Math.PI * 1.15 + state.mx * 0.22;
      rig.rotation.x =
        0.12 - Math.sin(s * Math.PI) * 0.28 - state.my * 0.18;

      // Aperture iris & focus element breathing
      const irisScale = 0.85 + Math.sin(s * Math.PI * 3) * 0.14;
      irisGroup.scale.setScalar(irisScale);
      irisGroup.rotation.z = s * 1.8 + (shouldReduceMotion ? 0 : t * 0.08);

      frontElement.position.z = 0.65 + Math.sin(s * Math.PI * 2) * 0.25;
      rearElement.position.z = -0.55 - Math.sin(s * Math.PI * 2) * 0.25;

      // Depth rings parallax
      depthRings.forEach((ring, idx) => {
        ring.rotation.x = state.my * (0.06 + idx * 0.03) + s * 0.4;
        ring.rotation.y = state.mx * (0.08 + idx * 0.03) - s * 0.3;
      });

      // Subtle camera dolly
      camera.position.x = state.mx * 0.45;
      camera.position.y = -state.my * 0.32;
      camera.position.z = 10.5 - s * 1.6;
      camera.lookAt(0, 0, -1);

      if (!shouldReduceMotion) {
        particles.rotation.y = t * 0.018 + s * 0.4;
        particles.rotation.x = t * 0.008;
      }

      renderer.render(scene, camera);
      if (!shouldReduceMotion) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    animate();

    const onResize = () => {
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 900;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.cancelAnimationFrame(rafId);

      outerBarrelGeo.dispose();
      focusRingGeo.dispose();
      amberHairlineGeo.dispose();
      discGeo.dispose();
      bladeGeo.dispose();
      depthRingGeo.dispose();
      particleGeo.dispose();
      alloyMat.dispose();
      machinedMat.dispose();
      amberAccentMat.dispose();
      cyanGlassMat.dispose();
      particleMat.dispose();
      depthRings.forEach((r) => (r.material as THREE.Material).dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [shouldReduceMotion]);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_70%_35%,rgba(245,158,11,0.08),transparent_55%)]"
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-85"
    />
  );
};
