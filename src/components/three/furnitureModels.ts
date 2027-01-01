import * as THREE from 'three';
import { FurnitureModelType } from '@/src/types';
import {
  createBoucleTexture,
  createTravertineTexture,
  createWoodTexture,
} from './proceduralTextures';

export interface FurnitureMaterialConfig {
  upholsteryHex: string;
  woodHex: string;
  materialKind: 'boucle' | 'linen' | 'leather' | 'walnut' | 'teak' | 'oak' | 'travertine';
  maxAnisotropy: number;
}

export interface BuiltFurnitureModel {
  group: THREE.Group;
  dispose: () => void;
  defaultCameraPos: THREE.Vector3;
  target: THREE.Vector3;
  shadowScale: [number, number];
}

function makeRoundedBox(w: number, h: number, d: number, r = 0.04, bevel = 0.015): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2 - bevel;
  const hd = d / 2 - bevel;
  const radius = Math.min(r, hw * 0.4, hd * 0.4);

  shape.moveTo(-hw + radius, -hd);
  shape.lineTo(hw - radius, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + radius);
  shape.lineTo(hw, hd - radius);
  shape.quadraticCurveTo(hw, hd, hw - radius, hd);
  shape.lineTo(-hw + radius, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - radius);
  shape.lineTo(-hw, -hd + radius);
  shape.quadraticCurveTo(-hw, -hd, -hw + radius, -hd);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 4,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export function buildFurnitureModel(
  type: FurnitureModelType,
  config: FurnitureMaterialConfig
): BuiltFurnitureModel {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const woodTex = createWoodTexture(config.woodHex, config.maxAnisotropy);
  const fabricTex = createBoucleTexture(config.upholsteryHex, config.maxAnisotropy);
  const stoneTex = createTravertineTexture('#DBD0BE', config.maxAnisotropy);
  disposables.push(woodTex.map, woodTex.bumpMap, fabricTex.map, fabricTex.bumpMap, stoneTex.map, stoneTex.bumpMap);

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex.map,
    bumpMap: woodTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.48,
    metalness: 0.04,
  });

  const isLeather = config.materialKind === 'leather';
  const fabricMat = new THREE.MeshPhysicalMaterial({
    map: isLeather ? null : fabricTex.map,
    color: isLeather ? new THREE.Color(config.upholsteryHex) : new THREE.Color('#ffffff'),
    bumpMap: isLeather ? null : fabricTex.bumpMap,
    bumpScale: isLeather ? 0 : 0.022,
    roughness: isLeather ? 0.42 : 0.92,
    metalness: 0.0,
    sheen: isLeather ? 0.15 : 0.65,
    sheenRoughness: isLeather ? 0.5 : 0.78,
    sheenColor: new THREE.Color(config.upholsteryHex).lerp(new THREE.Color('#ffffff'), 0.25),
    clearcoat: isLeather ? 0.18 : 0.0,
    clearcoatRoughness: 0.45,
  });

  const brassMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#C4A56B'),
    metalness: 0.92,
    roughness: 0.24,
    anisotropy: 0.7,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    map: stoneTex.map,
    bumpMap: stoneTex.bumpMap,
    bumpScale: 0.015,
    roughness: 0.68,
    metalness: 0.02,
  });

  const linenMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#EFEBE4'),
    roughness: 0.94,
    sheen: 0.5,
    sheenRoughness: 0.85,
  });

  disposables.push(woodMat, fabricMat, brassMat, stoneMat, linenMat);

  const addMesh = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    disposables.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  let defaultCameraPos = new THREE.Vector3(3.1, 1.65, 3.6);
  let target = new THREE.Vector3(0, 0.45, 0);
  let shadowScale: [number, number] = [3.2, 2.0];

  if (type === 'sofa') {
    // Recessed solid walnut plinth
    addMesh(makeRoundedBox(2.26, 0.13, 0.88, 0.06, 0.012), woodMat, 0, 0.065, 0);
    // Upholstered deck base
    addMesh(makeRoundedBox(2.42, 0.22, 0.98, 0.12, 0.03), fabricMat, 0, 0.22, 0);
    // Three generous curved seat cushions
    [-0.76, 0, 0.76].forEach((x) => {
      addMesh(makeRoundedBox(0.74, 0.16, 0.84, 0.09, 0.04), fabricMat, x, 0.39, 0.04);
    });
    // Continuous curved sweeping backrest
    addMesh(makeRoundedBox(2.42, 0.56, 0.24, 0.12, 0.05), fabricMat, 0, 0.56, -0.37);
    // Left and right rounded armrests
    [-1.1, 1.1].forEach((x) => {
      addMesh(makeRoundedBox(0.24, 0.44, 0.94, 0.1, 0.045), fabricMat, x, 0.46, 0);
    });
    // Two tailored accent pillows
    const pillowGeo = makeRoundedBox(0.42, 0.32, 0.11, 0.07, 0.03);
    const p1 = addMesh(pillowGeo, linenMat, -0.84, 0.57, -0.18);
    p1.rotation.set(-0.22, 0.28, 0.04);
    const p2 = addMesh(pillowGeo.clone(), linenMat, 0.84, 0.57, -0.18);
    p2.rotation.set(-0.22, -0.28, -0.04);

    // Subtle brushed brass foot glides
    [[-1.02, -0.36], [1.02, -0.36], [-1.02, 0.36], [1.02, 0.36]].forEach(([x, z]) => {
      addMesh(new THREE.CylinderGeometry(0.025, 0.025, 0.015, 16), brassMat, x, 0.0075, z);
    });

    defaultCameraPos = new THREE.Vector3(2.9, 1.45, 3.3);
    target = new THREE.Vector3(0, 0.38, 0);
    shadowScale = [3.6, 1.9];
  } else if (type === 'dining_table') {
    // Solid bullnose tabletop
    addMesh(makeRoundedBox(2.5, 0.075, 1.12, 0.18, 0.022), woodMat, 0, 0.74, 0);
    // Under-table chamfered apron frame
    addMesh(makeRoundedBox(2.1, 0.045, 0.76, 0.08, 0.01), woodMat, 0, 0.685, 0);

    // Twin fluted architectural pedestals
    [-0.68, 0.68].forEach((px) => {
      const ped = new THREE.Group();
      const coreGeo = new THREE.CylinderGeometry(0.21, 0.22, 0.67, 28);
      disposables.push(coreGeo);
      const core = new THREE.Mesh(coreGeo, woodMat);
      core.scale.set(0.85, 1, 1.38);
      core.position.set(px, 0.335, 0);
      core.castShadow = true;
      core.receiveShadow = true;
      ped.add(core);

      const flutes = 20;
      const fluteGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.665, 10);
      disposables.push(fluteGeo);
      for (let i = 0; i < flutes; i++) {
        const angle = (i / flutes) * Math.PI * 2;
        const fx = px + Math.cos(angle) * 0.18;
        const fz = Math.sin(angle) * 0.3;
        const slat = new THREE.Mesh(fluteGeo, woodMat);
        slat.position.set(fx, 0.335, fz);
        slat.castShadow = true;
        ped.add(slat);
      }

      // Thin brushed brass base ring
      const ringGeo = new THREE.CylinderGeometry(0.23, 0.23, 0.018, 32);
      disposables.push(ringGeo);
      const ring = new THREE.Mesh(ringGeo, brassMat);
      ring.scale.set(0.85, 1, 1.38);
      ring.position.set(px, 0.009, 0);
      ped.add(ring);

      group.add(ped);
    });

    // Sculptural travertine centerpiece bowl on top
    const bowlPoints = [
      new THREE.Vector2(0.0, 0),
      new THREE.Vector2(0.11, 0),
      new THREE.Vector2(0.1, 0.05),
      new THREE.Vector2(0.22, 0.1),
      new THREE.Vector2(0.24, 0.16),
      new THREE.Vector2(0.22, 0.16),
      new THREE.Vector2(0.18, 0.11),
      new THREE.Vector2(0.0, 0.09),
    ];
    addMesh(new THREE.LatheGeometry(bowlPoints, 32), stoneMat, 0, 0.778, 0);

    defaultCameraPos = new THREE.Vector3(2.9, 1.7, 3.3);
    target = new THREE.Vector3(0, 0.44, 0);
    shadowScale = [3.5, 2.0];
  } else if (type === 'lounge_chair') {
    // Sculpted solid walnut frame legs
    const legOffsets = [
      [-0.42, 0.34],
      [0.42, 0.34],
      [-0.42, -0.34],
      [0.42, -0.34],
    ];
    legOffsets.forEach(([x, z], idx) => {
      const h = idx < 2 ? 0.59 : 0.74;
      const leg = addMesh(new THREE.CylinderGeometry(0.025, 0.019, h, 14), woodMat, x, h / 2, z);
      leg.rotation.x = idx < 2 ? -0.06 : 0.14;
    });
    // Side rails & sculptural curved armrests
    [-0.42, 0.42].forEach((x) => {
      const rail = addMesh(makeRoundedBox(0.045, 0.055, 0.72, 0.015, 0.008), woodMat, x, 0.32, 0);
      rail.rotation.x = 0.06;
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 0.57, 0.36),
        new THREE.Vector3(x, 0.61, 0.08),
        new THREE.Vector3(x, 0.58, -0.2),
        new THREE.Vector3(x, 0.68, -0.36),
      ]);
      const armGeo = new THREE.TubeGeometry(armCurve, 22, 0.026, 12, false);
      addMesh(armGeo, woodMat, 0, 0, 0);
    });
    // Cross stretchers
    addMesh(makeRoundedBox(0.84, 0.04, 0.05, 0.01, 0.008), woodMat, 0, 0.31, 0.3);
    addMesh(makeRoundedBox(0.84, 0.04, 0.05, 0.01, 0.008), woodMat, 0, 0.25, -0.3);
    // Brass leg tips
    legOffsets.forEach(([x, z]) => {
      addMesh(new THREE.CylinderGeometry(0.02, 0.018, 0.03, 12), brassMat, x, 0.015, z);
    });

    // Plush saddle leather seat & angled backrest cushions
    const seat = addMesh(makeRoundedBox(0.76, 0.15, 0.72, 0.08, 0.038), fabricMat, 0, 0.41, 0.05);
    seat.rotation.x = -0.07;

    const back = addMesh(makeRoundedBox(0.74, 0.62, 0.15, 0.08, 0.04), fabricMat, 0, 0.72, -0.26);
    back.rotation.x = -0.24;

    defaultCameraPos = new THREE.Vector3(1.85, 1.15, 2.05);
    target = new THREE.Vector3(0, 0.45, 0);
    shadowScale = [1.8, 1.6];
  } else if (type === 'platform_bed') {
    // Deep cantilevered recessed support base
    addMesh(makeRoundedBox(1.58, 0.16, 1.75, 0.04, 0.01), woodMat, 0, 0.08, -0.06);
    // Floating solid walnut deck
    addMesh(makeRoundedBox(2.05, 0.11, 2.26, 0.06, 0.016), woodMat, 0, 0.22, 0);
    // Upholstered linen headboard
    addMesh(makeRoundedBox(2.04, 0.88, 0.14, 0.05, 0.03), fabricMat, 0, 0.68, -1.04);
    // Mattress
    addMesh(makeRoundedBox(1.86, 0.22, 2.0, 0.06, 0.03), linenMat, 0, 0.38, 0.04);
    // Folded duvet blanket layer
    addMesh(makeRoundedBox(1.9, 0.09, 1.38, 0.06, 0.025), linenMat, 0, 0.49, 0.36);
    // Woven throw blanket across foot of bed
    addMesh(makeRoundedBox(1.92, 0.04, 0.48, 0.04, 0.015), fabricMat, 0, 0.54, 0.76);
    // Pair of linen sleeping pillows
    [-0.46, 0.46].forEach((px) => {
      const p = addMesh(makeRoundedBox(0.76, 0.15, 0.44, 0.07, 0.04), linenMat, px, 0.56, -0.7);
      p.rotation.x = 0.22;
    });
    // Fluted travertine side table left + warm brass accent
    addMesh(new THREE.CylinderGeometry(0.24, 0.24, 0.48, 24), stoneMat, -1.32, 0.24, -0.78);
    addMesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), brassMat, -1.32, 0.49, -0.78);

    defaultCameraPos = new THREE.Vector3(3.1, 1.75, 3.4);
    target = new THREE.Vector3(-0.08, 0.42, 0);
    shadowScale = [3.6, 3.0];
  } else if (type === 'coffee_table') {
    const slabMat = config.materialKind === 'walnut' ? woodMat : stoneMat;
    // Recessed intersecting slab base
    addMesh(makeRoundedBox(1.05, 0.28, 0.26, 0.02, 0.01), slabMat, 0, 0.14, 0);
    addMesh(makeRoundedBox(0.26, 0.28, 0.85, 0.02, 0.01), slabMat, 0, 0.14, 0);
    // Monolithic honed top slab
    addMesh(makeRoundedBox(1.56, 0.08, 1.02, 0.05, 0.018), slabMat, 0, 0.32, 0);
    // Stacked art book prop
    addMesh(makeRoundedBox(0.32, 0.036, 0.42, 0.008, 0.004), linenMat, -0.34, 0.38, 0.12);
    // Brass tray accent
    addMesh(new THREE.CylinderGeometry(0.14, 0.13, 0.02, 28), brassMat, 0.32, 0.37, -0.14);

    defaultCameraPos = new THREE.Vector3(2.1, 1.15, 2.35);
    target = new THREE.Vector3(0, 0.22, 0);
    shadowScale = [2.4, 1.7];
  } else if (type === 'credenza') {
    // Solid walnut cabinet body
    addMesh(makeRoundedBox(2.2, 0.56, 0.52, 0.025, 0.01), woodMat, 0, 0.44, 0);
    // Recessed plinth base
    addMesh(makeRoundedBox(2.04, 0.16, 0.42, 0.015, 0.008), woodMat, 0, 0.08, 0);
    // Four vertical fluted door fronts + brushed brass pulls
    const doors = 4;
    for (let d = 0; d < doors; d++) {
      const dx = -0.81 + d * 0.54;
      addMesh(makeRoundedBox(0.51, 0.52, 0.028, 0.01, 0.005), woodMat, dx, 0.44, 0.268);
      for (let s = -4; s <= 4; s++) {
        addMesh(new THREE.BoxGeometry(0.022, 0.48, 0.016), woodMat, dx + s * 0.052, 0.44, 0.285);
      }
      // Minimal vertical brass pull
      const pullX = d % 2 === 0 ? dx + 0.21 : dx - 0.21;
      addMesh(makeRoundedBox(0.014, 0.14, 0.025, 0.005, 0.003), brassMat, pullX, 0.48, 0.3);
    }

    defaultCameraPos = new THREE.Vector3(2.4, 1.25, 2.9);
    target = new THREE.Vector3(0, 0.38, 0);
    shadowScale = [3.0, 1.4];
  } else if (type === 'wardrobe') {
    // Tall architectural cabinet body
    addMesh(makeRoundedBox(1.85, 2.08, 0.62, 0.02, 0.01), woodMat, 0, 1.12, 0);
    addMesh(makeRoundedBox(1.74, 0.08, 0.54, 0.01, 0.005), woodMat, 0, 0.04, 0);
    // Three tall doors with vertical chamfered finger groove & brass handles
    [-0.6, 0, 0.6].forEach((dx, i) => {
      addMesh(makeRoundedBox(0.585, 2.02, 0.03, 0.01, 0.005), woodMat, dx, 1.12, 0.318);
      addMesh(makeRoundedBox(0.018, 0.48, 0.028, 0.005, 0.002), brassMat, dx + (i === 1 ? -0.24 : 0.24), 1.08, 0.34);
    });

    defaultCameraPos = new THREE.Vector3(2.8, 1.65, 3.6);
    target = new THREE.Vector3(0, 1.05, 0);
    shadowScale = [2.6, 1.4];
  } else if (type === 'office_desk') {
    // Knife-edge solid walnut desktop
    addMesh(makeRoundedBox(1.85, 0.055, 0.82, 0.04, 0.012), woodMat, 0, 0.74, 0);
    // Recessed saddle leather desk blotter inlay
    addMesh(makeRoundedBox(0.92, 0.012, 0.54, 0.02, 0.003), fabricMat, 0, 0.77, 0.02);
    // Dual slim under-desk drawer apron
    addMesh(makeRoundedBox(1.68, 0.095, 0.66, 0.015, 0.006), woodMat, 0, 0.665, 0);
    // Brass drawer handles
    [-0.42, 0.42].forEach((dx) => {
      addMesh(makeRoundedBox(0.14, 0.014, 0.022, 0.004, 0.002), brassMat, dx, 0.665, 0.34);
    });
    // Tapered sculptural legs
    [[-0.78, 0.28], [0.78, 0.28], [-0.78, -0.28], [0.78, -0.28]].forEach(([x, z]) => {
      addMesh(new THREE.CylinderGeometry(0.032, 0.02, 0.68, 14), woodMat, x, 0.34, z);
      addMesh(new THREE.CylinderGeometry(0.021, 0.019, 0.04, 14), brassMat, x, 0.02, z);
    });

    defaultCameraPos = new THREE.Vector3(2.3, 1.4, 2.7);
    target = new THREE.Vector3(0, 0.45, 0);
    shadowScale = [2.6, 1.5];
  } else if (type === 'bookshelf') {
    // Vertical solid timber stiles
    [-0.56, 0, 0.56].forEach((x) => {
      [-0.14, 0.14].forEach((z) => {
        addMesh(new THREE.CylinderGeometry(0.022, 0.022, 1.88, 14), woodMat, x, 0.94, z);
      });
    });
    // Five solid shelves with brass collar accents
    [0.14, 0.56, 0.98, 1.4, 1.82].forEach((y) => {
      addMesh(makeRoundedBox(1.24, 0.038, 0.38, 0.02, 0.008), woodMat, 0, y, 0);
      [-0.56, 0.56].forEach((x) => {
        addMesh(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 16), brassMat, x, y + 0.025, 0.14);
      });
    });
    // Styling books & stoneware vessel
    addMesh(makeRoundedBox(0.24, 0.28, 0.2, 0.005, 0.003), linenMat, -0.28, 1.14, 0);
    addMesh(new THREE.CylinderGeometry(0.08, 0.1, 0.22, 24), stoneMat, 0.28, 0.69, 0);

    defaultCameraPos = new THREE.Vector3(2.3, 1.35, 3.2);
    target = new THREE.Vector3(0, 0.92, 0);
    shadowScale = [1.9, 1.0];
  } else {
    // Sculptural accent lamp (travertine column + unlacquered brass dome)
    addMesh(new THREE.CylinderGeometry(0.14, 0.17, 0.42, 32), stoneMat, 0, 0.21, 0);
    addMesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 18), brassMat, 0, 0.5, 0);
    const domeGeo = new THREE.SphereGeometry(0.28, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2);
    disposables.push(domeGeo);
    const dome = new THREE.Mesh(domeGeo, brassMat);
    dome.position.set(0, 0.52, 0);
    dome.castShadow = true;
    group.add(dome);
    // Warm glowing diffuser inside shade
    const bulbMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#FFF4DE'),
      emissive: new THREE.Color('#FFD9A0'),
      emissiveIntensity: 1.4,
      roughness: 0.4,
    });
    disposables.push(bulbMat);
    addMesh(new THREE.CircleGeometry(0.26, 32).rotateX(Math.PI / 2), bulbMat, 0, 0.522, 0);

    defaultCameraPos = new THREE.Vector3(1.1, 0.72, 1.25);
    target = new THREE.Vector3(0, 0.34, 0);
    shadowScale = [0.95, 0.95];
  }

  // Ensure bottom sits flush on y=0
  const box = new THREE.Box3().setFromObject(group);
  if (Number.isFinite(box.min.y)) {
    group.position.y -= box.min.y;
  }

  return {
    group,
    defaultCameraPos,
    target,
    shadowScale,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
