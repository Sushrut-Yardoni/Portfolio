import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type FocalLength = '24mm' | '50mm' | '85mm';

interface ThreeLensOverlayProps {
  focalLength: FocalLength;
  pointer: { x: number; y: number };
  reducedMotion: boolean;
}

/**
 * Interactive Three.js 3D optical aperture iris & anamorphic flare ring
 * layered over the macro DSLR lens plate.
 */
export const ThreeLensOverlay: React.FC<ThreeLensOverlayProps> = ({
  focalLength,
  pointer,
  reducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef({ x: 0, y: 0, aperture: 1, flareScale: 1 });

  useEffect(() => {
    targetRef.current.x = pointer.x;
    targetRef.current.y = pointer.y;
  }, [pointer]);

  useEffect(() => {
    if (focalLength === '24mm') {
      targetRef.current.aperture = 1.15;
      targetRef.current.flareScale = 0.85;
    } else if (focalLength === '50mm') {
      targetRef.current.aperture = 1.0;
      targetRef.current.flareScale = 1.05;
    } else {
      targetRef.current.aperture = 0.82;
      targetRef.current.flareScale = 1.25;
    }
  }, [focalLength]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const rig = new THREE.Group();
    scene.add(rig);

    // Outer precision focus ring (amber-tinted metallic hairline)
    const outerRingGeo = new THREE.TorusGeometry(1.52, 0.012, 16, 96);
    const outerRingMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.34,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    rig.add(outerRing);

    // Inner optical element ring
    const innerRingGeo = new THREE.TorusGeometry(1.18, 0.008, 12, 80);
    const innerRingMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.position.z = 0.15;
    rig.add(innerRing);

    // 9-blade precision aperture iris
    const irisGroup = new THREE.Group();
    irisGroup.position.z = 0.08;
    rig.add(irisGroup);

    const bladeCount = 9;
    const blades: THREE.Mesh[] = [];
    const bladeGeo = new THREE.PlaneGeometry(0.65, 0.16);
    const bladeMat = new THREE.MeshBasicMaterial({
      color: 0x27272a,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    });

    for (let i = 0; i < bladeCount; i++) {
      const blade = new THREE.Mesh(bladeGeo, bladeMat);
      const angle = (i / bladeCount) * Math.PI * 2;
      blade.position.set(Math.cos(angle) * 1.05, Math.sin(angle) * 1.05, 0);
      blade.rotation.z = angle + 0.55;
      irisGroup.add(blade);
      blades.push(blade);
    }

    // Horizontal anamorphic streak flare
    const flareGeo = new THREE.PlaneGeometry(3.4, 0.018);
    const flareMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
    });
    const flare = new THREE.Mesh(flareGeo, flareMat);
    flare.position.z = 0.22;
    rig.add(flare);

    let rafId = 0;
    let currentRotX = 0;
    let currentRotY = 0;
    let currentScale = 1;

    const renderFrame = () => {
      if (!reducedMotion) {
        currentRotY += (targetRef.current.x * 0.14 - currentRotY) * 0.08;
        currentRotX += (-targetRef.current.y * 0.12 - currentRotX) * 0.08;
        currentScale += (targetRef.current.aperture - currentScale) * 0.08;

        rig.rotation.y = currentRotY;
        rig.rotation.x = currentRotX;
        irisGroup.scale.setScalar(currentScale);
        irisGroup.rotation.z += 0.0012;
        flare.scale.x += (targetRef.current.flareScale - flare.scale.x) * 0.08;
      }

      renderer.render(scene, camera);
      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.cancelAnimationFrame(rafId);
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      bladeGeo.dispose();
      bladeMat.dispose();
      flareGeo.dispose();
      flareMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20"
    />
  );
};
