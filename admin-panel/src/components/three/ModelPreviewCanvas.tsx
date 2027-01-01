import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ModelPreviewCanvasProps {
  modelType: string;
  background?: 'ivory' | 'sand' | 'charcoal';
  autoRotate?: boolean;
  scale?: number;
  wireframe?: boolean;
}

const BG_MAP = {
  ivory: 0xf7f4ef,
  sand: 0xe8dfd1,
  charcoal: 0x262421,
};

function buildFurnitureGroup(modelType: string, wireframe: boolean): THREE.Group {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({
    color: 0x5c402c,
    roughness: 0.58,
    metalness: 0.05,
    wireframe,
  });
  const fabric = new THREE.MeshStandardMaterial({
    color: 0xe5ddd0,
    roughness: 0.85,
    metalness: 0.0,
    wireframe,
  });
  const brass = new THREE.MeshStandardMaterial({
    color: 0xb69a70,
    roughness: 0.28,
    metalness: 0.78,
    wireframe,
  });

  if (modelType === 'sofa') {
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.24, 1.0), wood);
    base.position.y = 0.22;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.28, 0.92), fabric);
    seat.position.y = 0.48;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.65, 0.22), fabric);
    back.position.set(0, 0.82, -0.35);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.92), fabric);
    armL.position.set(-1.18, 0.62, 0);
    const armR = armL.clone();
    armR.position.x = 1.18;
    group.add(base, seat, back, armL, armR);
  } else if (modelType === 'dining_table' || modelType === 'conference_table') {
    const width = modelType === 'conference_table' ? 3.4 : 2.5;
    const top = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 1.15), wood);
    top.position.y = 0.82;
    const legGeo = new THREE.CylinderGeometry(0.18, 0.21, 0.78, 24);
    const legL = new THREE.Mesh(legGeo, wood);
    legL.position.set(-width * 0.3, 0.39, 0);
    const legR = legL.clone();
    legR.position.x = width * 0.3;
    group.add(top, legL, legR);
    if (modelType === 'conference_table') {
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 0.18), brass);
      inlay.position.y = 0.875;
      group.add(inlay);
    }
  } else if (modelType === 'platform_bed') {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 2.3), wood);
    deck.position.y = 0.22;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.28, 2.1), fabric);
    mattress.position.y = 0.47;
    const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.18), fabric);
    headboard.position.set(0, 0.72, -1.08);
    group.add(deck, mattress, headboard);
  } else if (modelType === 'office_desk') {
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 1.0), wood);
    top.position.y = 0.82;
    const blotter = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.02, 0.56), new THREE.MeshStandardMaterial({ color: 0x8e5232, roughness: 0.6, wireframe }));
    blotter.position.set(0, 0.88, 0.08);
    const pedL = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.78, 0.94), wood);
    pedL.position.set(-0.92, 0.39, 0);
    const pedR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.78, 0.94), wood);
    pedR.position.set(0.86, 0.39, 0);
    group.add(top, blotter, pedL, pedR);
  } else if (modelType === 'executive_chair' || modelType === 'lounge_chair') {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.72), fabric);
    seat.position.y = 0.48;
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.78, 0.14), fabric);
    back.position.set(0, 0.88, -0.32);
    back.rotation.x = -0.12;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.38, 16), brass);
    stem.position.y = 0.25;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.06, 5), brass);
    foot.position.y = 0.06;
    group.add(seat, back, stem, foot);
  } else {
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 0.72), wood);
    body.position.y = 0.46;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.08, 0.76), brass);
    trim.position.y = 0.84;
    group.add(body, trim);
  }

  return group;
}

export function ModelPreviewCanvas({
  modelType,
  background = 'ivory',
  autoRotate = true,
  scale = 1,
  wireframe = false,
}: ModelPreviewCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 480;
    const height = container.clientHeight || 320;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG_MAP[background]);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(3.2, 2.1, 4.1);
    camera.lookAt(0, 0.55, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x8b7e6d, 1.15);
    const key = new THREE.DirectionalLight(0xfff6ea, 1.25);
    key.position.set(4, 6, 4);
    const fill = new THREE.DirectionalLight(0xdbe4ee, 0.55);
    fill.position.set(-4, 3, -3);
    scene.add(hemi, key, fill);

    const gridColor = background === 'charcoal' ? 0x45413c : 0xd8d1c7;
    const grid = new THREE.GridHelper(6, 12, gridColor, gridColor);
    scene.add(grid);

    const group = buildFurnitureGroup(modelType, wireframe);
    group.scale.setScalar(scale);
    scene.add(group);

    let isDragging = false;
    let lastX = 0;
    let rotationY = 0.45;
    group.rotation.y = rotationY;

    const onDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging) return;
      rotationY += (e.clientX - lastX) * 0.01;
      lastX = e.clientX;
      group.rotation.y = rotationY;
    };
    const onUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (autoRotate && !isDragging) {
        rotationY += 0.0045;
        group.rotation.y = rotationY;
      }
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 320;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [modelType, background, autoRotate, scale, wireframe]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[280px] select-none overflow-hidden"
      aria-label="Interactive 3D model preview viewport"
    />
  );
}
