import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FurnitureModelType } from '@/src/types';
import { buildFurnitureModel, BuiltFurnitureModel } from './furnitureModels';
import { createContactShadowTexture } from './proceduralTextures';

export type StudioEnvironmentId = 'ivory' | 'sand' | 'charcoal';

interface Furniture3DViewerProps {
  modelType: FurnitureModelType;
  modelUrl?: string;
  modelFormat?: 'glb' | 'gltf' | 'procedural';
  productName: string;
  upholsteryHex?: string;
  woodHex?: string;
  materialKind?: 'boucle' | 'linen' | 'leather' | 'walnut' | 'teak' | 'oak' | 'travertine';
  fallbackImage?: string;
  heightClass?: string;
  swatches?: Array<{ id: string; name: string; hex: string; upholsteryHex?: string; woodHex?: string }>;
  onSelectSwatch?: (swatchId: string) => void;
  activeSwatchId?: string;
  showDockByDefault?: boolean;
  defaultEnvironment?: StudioEnvironmentId;
  enablePan?: boolean;
  autoRotate?: boolean;
  scale?: number;
  initialCameraPosition?: [number, number, number];
  onLoadError?: () => void;
}

const ENVIRONMENTS: Record<
  StudioEnvironmentId,
  { label: string; bg: string; floor: string; keyIntensity: number; hemiIntensity: number; rimColor: string; dark: boolean }
> = {
  ivory: {
    label: 'Daylight',
    bg: '#F7F4EF',
    floor: '#EDE7DD',
    keyIntensity: 2.35,
    hemiIntensity: 1.05,
    rimColor: '#E5EEF8',
    dark: false,
  },
  sand: {
    label: 'Atelier',
    bg: '#EDE7DD',
    floor: '#DFD6C7',
    keyIntensity: 2.2,
    hemiIntensity: 0.95,
    rimColor: '#FFF0D8',
    dark: false,
  },
  charcoal: {
    label: 'Evening',
    bg: '#242321',
    floor: '#2E2C29',
    keyIntensity: 2.55,
    hemiIntensity: 0.68,
    rimColor: '#B69A70',
    dark: true,
  },
};

const _targetCam = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeObject3D(root: THREE.Object3D) {
  const seenGeos = new Set<THREE.BufferGeometry>();
  const seenMats = new Set<THREE.Material>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !seenGeos.has(mesh.geometry)) {
      seenGeos.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => {
        if (!seenMats.has(m)) {
          seenMats.add(m);
          Object.values(m).forEach((val) => {
            if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
              (val as THREE.Texture).dispose();
            }
          });
          m.dispose();
        }
      });
    }
  });
}

export function Furniture3DViewer({
  modelType,
  modelUrl,
  modelFormat = 'procedural',
  productName,
  upholsteryHex = '#EDE7DC',
  woodHex = '#5A3E2B',
  materialKind = 'boucle',
  fallbackImage,
  heightClass = 'h-[480px] sm:h-[560px]',
  swatches,
  onSelectSwatch,
  activeSwatchId,
  showDockByDefault = true,
  defaultEnvironment = 'ivory',
  enablePan = true,
  autoRotate: initialAutoRotate = false,
  scale = 1,
  initialCameraPosition,
  onLoadError,
}: Furniture3DViewerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [loadError, setLoadError] = useState(false);
  const [environment, setEnvironment] = useState<StudioEnvironmentId>(defaultEnvironment);
  const [dockOpen, setDockOpen] = useState(showDockByDefault);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(initialAutoRotate);
  const [activeAngle, setActiveAngle] = useState<'hero' | 'front' | 'side' | 'top'>('hero');

  const controlsApiRef = useRef<{
    setCameraPreset: (preset: 'hero' | 'front' | 'side' | 'top') => void;
    zoomBy: (factor: number) => void;
    updateModel: (
      type: FurnitureModelType,
      url: string | undefined,
      fmt: 'glb' | 'gltf' | 'procedural',
      uHex: string,
      wHex: string,
      mKind: Furniture3DViewerProps['materialKind'],
      modelScale: number
    ) => void;
    updateEnvironment: (envId: StudioEnvironmentId) => void;
    setAutoRotate: (enabled: boolean) => void;
    setPanEnabled: (enabled: boolean) => void;
  } | null>(null);

  const initialPropsRef = useRef({
    modelType,
    modelUrl,
    modelFormat,
    upholsteryHex,
    woodHex,
    materialKind,
    environment,
    enablePan,
    autoRotate: initialAutoRotate,
    scale,
    initialCameraPosition,
  });

  const onLoadErrorRef = useRef(onLoadError);
  useEffect(() => {
    onLoadErrorRef.current = onLoadError;
  }, [onLoadError]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareWebGL();
    let disposed = false;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setLoadError(true);
      setLoading(false);
      onLoadErrorRef.current?.();
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initEnv = ENVIRONMENTS[initialPropsRef.current.environment];
    scene.background = new THREE.Color(initEnv.bg);
    scene.fog = new THREE.Fog(initEnv.bg, 7.5, 20);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 48);
    camera.position.set(2.9, 1.5, 3.4);

    // Environment lighting via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const hemiLight = new THREE.HemisphereLight('#F7F9FC', '#B6A38C', initEnv.hemiIntensity);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E6', initEnv.keyIntensity);
    keyLight.position.set(4.5, 6.4, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    const d = 3.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initEnv.rimColor, 0.85);
    rimLight.position.set(-4.2, 3.8, -3.5);
    scene.add(rimLight);

    const rectLights: THREE.RectAreaLight[] = [];
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight('#FFFBF2', 1.85, 4.2, 2.6);
      softbox.position.set(0, 4.0, 3.0);
      softbox.lookAt(0, 0.4, 0);
      scene.add(softbox);
      rectLights.push(softbox);
    }

    const floorGeo = new THREE.CircleGeometry(15, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initEnv.floor),
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.004;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: initEnv.dark ? 0.9 : 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.001;
    scene.add(shadowPlane);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = initialPropsRef.current.enablePan;
    controls.screenSpacePanning = false;
    controls.autoRotate = initialPropsRef.current.autoRotate;
    controls.autoRotateSpeed = 1.2;
    controls.minDistance = 0.85;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minPolarAngle = 0.14;

    let currentBuilt: BuiltFurnitureModel | null = null;
    let currentExternalGroup: THREE.Group | null = null;
    let currentDefaultCam = new THREE.Vector3(2.9, 1.5, 3.4);
    let currentTarget = new THREE.Vector3(0, 0.45, 0);
    let transitioning = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();
    let loadTicket = 0;

    const gltfLoader = new GLTFLoader();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function requestRender() {
      if (disposed || renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        renderDirty = false;
        const delta = Math.min((now - lastTime) / 1000, 0.08);
        lastTime = now;

        if (transitioning) {
          const lambda = 7.5;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCam.x, lambda, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCam.y, lambda, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCam.z, lambda, delta);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, delta);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, delta);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, delta);
          if (
            camera.position.distanceTo(_targetCam) < 0.015 &&
            controls.target.distanceTo(_targetLook) < 0.01
          ) {
            transitioning = false;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || transitioning || controls.autoRotate)) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    controls.addEventListener('start', () => {
      transitioning = false;
    });
    controls.addEventListener('change', requestRender);

    const clearCurrentModel = () => {
      if (currentBuilt) {
        scene.remove(currentBuilt.group);
        currentBuilt.dispose();
        currentBuilt = null;
      }
      if (currentExternalGroup) {
        scene.remove(currentExternalGroup);
        disposeObject3D(currentExternalGroup);
        currentExternalGroup = null;
      }
    };

    const mountProcedural = (
      type: FurnitureModelType,
      uHex: string,
      wHex: string,
      mKind: Furniture3DViewerProps['materialKind'],
      resetCam: boolean,
      modelScale: number
    ) => {
      clearCurrentModel();
      currentBuilt = buildFurnitureModel(type, {
        upholsteryHex: uHex,
        woodHex: wHex,
        materialKind: mKind || 'boucle',
        maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      });
      if (modelScale !== 1) {
        currentBuilt.group.scale.setScalar(modelScale);
      }
      scene.add(currentBuilt.group);
      shadowPlane.scale.set(
        currentBuilt.shadowScale[0] * modelScale,
        currentBuilt.shadowScale[1] * modelScale,
        1
      );
      currentDefaultCam.copy(currentBuilt.defaultCameraPos);
      currentTarget.copy(currentBuilt.target);

      if (resetCam) {
        if (initialPropsRef.current.initialCameraPosition) {
          camera.position.set(...initialPropsRef.current.initialCameraPosition);
        } else {
          camera.position.copy(currentDefaultCam);
        }
        controls.target.copy(currentTarget);
        _targetCam.copy(camera.position);
        _targetLook.copy(currentTarget);
        controls.update();
      }
      setLoadError(false);
      setLoadProgress(100);
      setLoading(false);
      requestRender();
    };

    const mountModel = (
      type: FurnitureModelType,
      url: string | undefined,
      fmt: 'glb' | 'gltf' | 'procedural',
      uHex: string,
      wHex: string,
      mKind: Furniture3DViewerProps['materialKind'],
      resetCam: boolean,
      modelScale: number
    ) => {
      const ticket = ++loadTicket;
      const shouldLoadExternal = Boolean(url) && (fmt === 'glb' || fmt === 'gltf');

      if (!shouldLoadExternal || !url) {
        mountProcedural(type, uHex, wHex, mKind, resetCam, modelScale);
        return;
      }

      setLoading(true);
      setLoadProgress(0);
      setLoadError(false);

      gltfLoader.load(
        url,
        (gltf) => {
          if (disposed || ticket !== loadTicket) {
            disposeObject3D(gltf.scene);
            return;
          }
          clearCurrentModel();

          const root = gltf.scene;
          const box = new THREE.Box3().setFromObject(root);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z, 0.01);
          const normalizedScale = (2.1 / maxDim) * modelScale;
          root.scale.setScalar(normalizedScale);

          // Center X/Z and ground base flush on y=0
          const scaledBox = new THREE.Box3().setFromObject(root);
          const scaledCenter = new THREE.Vector3();
          const scaledSize = new THREE.Vector3();
          scaledBox.getCenter(scaledCenter);
          scaledBox.getSize(scaledSize);
          root.position.x -= scaledCenter.x;
          root.position.z -= scaledCenter.z;
          root.position.y -= scaledBox.min.y;

          root.traverse((obj) => {
            const mesh = obj as THREE.Mesh;
            if (mesh.isMesh) {
              mesh.castShadow = !isSoftwareGl;
              mesh.receiveShadow = true;
            }
          });

          currentExternalGroup = root;
          scene.add(root);
          shadowPlane.scale.set(
            Math.max(scaledSize.x * 1.4, 1.4),
            Math.max(scaledSize.z * 1.4, 1.4),
            1
          );

          const dist = Math.max(scaledSize.length() * 1.25, 2.2);
          currentTarget.set(0, scaledSize.y * 0.45, 0);
          currentDefaultCam.set(dist * 0.72, scaledSize.y * 0.78 + 0.7, dist * 0.85);

          if (resetCam) {
            if (initialPropsRef.current.initialCameraPosition) {
              camera.position.set(...initialPropsRef.current.initialCameraPosition);
            } else {
              camera.position.copy(currentDefaultCam);
            }
            controls.target.copy(currentTarget);
            _targetCam.copy(camera.position);
            _targetLook.copy(currentTarget);
            controls.update();
          }

          setLoadProgress(100);
          setLoading(false);
          requestRender();
        },
        (progressEvent) => {
          if (disposed || ticket !== loadTicket) return;
          if (progressEvent.total > 0) {
            setLoadProgress(Math.min(99, Math.round((progressEvent.loaded / progressEvent.total) * 100)));
          }
        },
        () => {
          if (disposed || ticket !== loadTicket) return;
          setLoadError(true);
          setLoading(false);
          onLoadErrorRef.current?.();
        }
      );
    };

    const setCameraPreset = (preset: 'hero' | 'front' | 'side' | 'top') => {
      const dist = currentDefaultCam.distanceTo(currentTarget);
      _targetLook.copy(currentTarget);
      if (preset === 'hero') {
        _targetCam.copy(currentDefaultCam);
      } else if (preset === 'front') {
        _targetCam.set(currentTarget.x, currentTarget.y + 0.35, currentTarget.z + dist * 0.96);
      } else if (preset === 'side') {
        _targetCam.set(currentTarget.x + dist * 0.98, currentTarget.y + 0.32, currentTarget.z);
      } else {
        _targetCam.set(currentTarget.x, currentTarget.y + dist * 1.12, currentTarget.z + 0.35);
      }
      transitioning = true;
      requestRender();
    };

    const zoomBy = (factor: number) => {
      const offset = camera.position.clone().sub(controls.target);
      const nextDist = THREE.MathUtils.clamp(offset.length() * factor, controls.minDistance, controls.maxDistance);
      offset.setLength(nextDist);
      _targetCam.copy(controls.target).add(offset);
      _targetLook.copy(controls.target);
      transitioning = true;
      requestRender();
    };

    const updateEnvironment = (envId: StudioEnvironmentId) => {
      const cfg = ENVIRONMENTS[envId];
      scene.background = new THREE.Color(cfg.bg);
      scene.fog = new THREE.Fog(cfg.bg, 7.5, 20);
      floorMat.color.set(cfg.floor);
      keyLight.intensity = cfg.keyIntensity;
      hemiLight.intensity = cfg.hemiIntensity;
      rimLight.color.set(cfg.rimColor);
      shadowMat.opacity = cfg.dark ? 0.9 : 0.72;
      requestRender();
    };

    controlsApiRef.current = {
      setCameraPreset,
      zoomBy,
      updateModel: (t, url, fmt, u, w, m, s) => mountModel(t, url, fmt, u, w, m, false, s),
      updateEnvironment,
      setAutoRotate: (enabled) => {
        controls.autoRotate = enabled;
        if (enabled) requestRender();
      },
      setPanEnabled: (enabled) => {
        controls.enablePan = enabled;
      },
    };

    mountModel(
      initialPropsRef.current.modelType,
      initialPropsRef.current.modelUrl,
      initialPropsRef.current.modelFormat,
      initialPropsRef.current.upholsteryHex,
      initialPropsRef.current.woodHex,
      initialPropsRef.current.materialKind,
      true,
      initialPropsRef.current.scale
    );

    if (!isSoftwareGl && !initialPropsRef.current.modelUrl) {
      renderer.compile(scene, camera);
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 200);
        const h = Math.max(entry.contentRect.height, 200);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      controls.dispose();
      clearCurrentModel();
      floorGeo.dispose();
      floorMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      envRT.dispose();
      rectLights.forEach((l) => l.dispose());
      renderer.dispose();
      controlsApiRef.current = null;
    };
  }, []);

  useEffect(() => {
    controlsApiRef.current?.updateModel(modelType, modelUrl, modelFormat, upholsteryHex, woodHex, materialKind, scale);
  }, [modelType, modelUrl, modelFormat, upholsteryHex, woodHex, materialKind, scale]);

  useEffect(() => {
    controlsApiRef.current?.updateEnvironment(environment);
  }, [environment]);

  useEffect(() => {
    controlsApiRef.current?.setAutoRotate(isAutoRotating);
  }, [isAutoRotating]);

  useEffect(() => {
    controlsApiRef.current?.setPanEnabled(enablePan);
  }, [enablePan]);

  useEffect(() => {
    setEnvironment(defaultEnvironment);
  }, [defaultEnvironment]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleAngle = (angle: 'hero' | 'front' | 'side' | 'top') => {
    setActiveAngle(angle);
    setIsAutoRotating(false);
    controlsApiRef.current?.setCameraPreset(angle);
  };

  const isDark = ENVIRONMENTS[environment].dark;
  const isExternal = Boolean(modelUrl) && (modelFormat === 'glb' || modelFormat === 'gltf');

  if (loadError) {
    return (
      <div className={`relative w-full ${heightClass} bg-[#EDE7DD] overflow-hidden flex flex-col items-center justify-center p-6 text-center`}>
        {fallbackImage && (
          <img
            src={fallbackImage}
            alt={productName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover absolute inset-0"
          />
        )}
        <div className="relative z-10 bg-[#F7F4EF]/95 px-6 py-4 border border-[#DDD5C9] max-w-sm">
          <p className="font-serif text-xl text-[#242321]">Interactive 3D view unavailable</p>
          <p className="text-xs text-[#66615A] mt-1">
            Displaying studio photography instead. Please check back once the 3D asset is ready.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full ${
        isFullscreen ? 'h-screen w-screen fixed inset-0 z-50' : heightClass
      } overflow-hidden select-none ${isDark ? 'bg-[#242321]' : 'bg-[#F7F4EF]'}`}
    >
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D view of ${productName}`}
      />

      {/* Minimal Top Bar */}
      <div
        className={`pointer-events-none absolute top-4 left-5 right-5 flex items-center justify-between gap-4 ${
          isDark ? 'text-[#EDE7DD]' : 'text-[#242321]'
        }`}
      >
        <div className="flex items-center gap-2 text-xs tracking-wide">
          <span className="font-medium">Interactive 3D Studio</span>
          <span aria-hidden="true" className="opacity-45">·</span>
          <span className="opacity-75 hidden sm:inline">
            Drag to orbit · Right-drag to pan · Scroll to zoom
          </span>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isDark
              ? 'border-[#3E3B36] bg-[#2C2A27] text-[#F7F4EF] hover:border-[#B69A70]'
              : 'border-[#D8CFC1] bg-[#FFFFFF] text-[#242321] hover:border-[#74543C]'
          }`}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen 3D view'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      </div>

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F7F4EF] z-20 px-6 text-center">
          <div className="w-10 h-px bg-[#B69A70] mb-4" />
          <p className="font-serif text-xl text-[#242321]">
            {isExternal ? 'Loading 3D Model' : 'Preparing 3D Studio'}
          </p>
          <p className="text-xs text-[#66615A] mt-1">
            {isExternal
              ? 'Streaming high-detail geometry & PBR materials'
              : 'Calibrating timber grain & architectural lighting'}
          </p>
          {isExternal && (
            <div className="w-48 mt-4">
              <div className="h-[2px] w-full bg-[#EDE7DD] overflow-hidden">
                <div
                  className="h-full bg-[#74543C] transition-all duration-200"
                  style={{ width: `${loadProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-[#66615A] mt-1.5 tabular-nums">{loadProgress}%</p>
            </div>
          )}
        </div>
      )}

      {/* Collapsible Unified Bottom Dock */}
      <div className="pointer-events-none absolute bottom-4 left-0 right-0 flex flex-col items-center px-3 z-10">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium tracking-wide border transition-colors cursor-pointer ${
            isDark
              ? 'bg-[#2C2A27] border-[#3E3B36] text-[#EDE7DD] hover:text-white'
              : 'bg-[#FFFFFF] border-[#DCD4C8] text-[#4E4840] hover:text-[#242321]'
          }`}
        >
          {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          {dockOpen ? 'Hide Controls' : 'Studio Controls'}
        </button>

        {dockOpen && (
          <div
            className={`pointer-events-auto w-full max-w-[860px] border px-3 py-2.5 flex flex-wrap items-center justify-between gap-3 ${
              isDark
                ? 'bg-[#2A2825] border-[#3E3B36] text-[#F0EAE1]'
                : 'bg-[#FFFFFF] border-[#DCD4C8] text-[#242321]'
            }`}
          >
            {/* Camera Presets */}
            <div className="flex items-center gap-1">
              {(['hero', 'front', 'side', 'top'] as const).map((angle) => (
                <button
                  key={angle}
                  type="button"
                  onClick={() => handleAngle(angle)}
                  className={`px-2.5 py-1 text-xs capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeAngle === angle
                      ? isDark
                        ? 'bg-[#B69A70] text-[#242321] font-medium'
                        : 'bg-[#74543C] text-[#FFFFFF] font-medium'
                      : isDark
                      ? 'text-[#CFC8BD] hover:bg-[#3A3733]'
                      : 'text-[#66615A] hover:bg-[#EDE7DD]'
                  }`}
                >
                  {angle === 'hero' ? '3/4' : angle}
                </button>
              ))}
            </div>

            {/* Finish Swatch Switcher */}
            {swatches && swatches.length > 0 && onSelectSwatch && (
              <div className="flex items-center gap-1.5 border-l border-[#D8CFC1]/60 pl-3">
                <span className="text-[11px] opacity-65 hidden md:inline mr-1">Finish</span>
                {swatches.map((sw) => (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => onSelectSwatch(sw.id)}
                    title={sw.name}
                    aria-label={`Select ${sw.name}`}
                    className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                      activeSwatchId === sw.id
                        ? 'ring-2 ring-offset-1 ring-[#74543C] scale-110 border-white'
                        : 'border-black/15 hover:scale-105'
                    }`}
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </div>
            )}

            {/* Studio Environment Switcher */}
            <div className="flex items-center gap-1 border-l border-[#D8CFC1]/60 pl-3">
              {(['ivory', 'sand', 'charcoal'] as StudioEnvironmentId[]).map((envId) => (
                <button
                  key={envId}
                  type="button"
                  onClick={() => setEnvironment(envId)}
                  className={`px-2 py-1 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    environment === envId
                      ? isDark
                        ? 'bg-[#EDE7DD] text-[#242321] font-medium'
                        : 'bg-[#242321] text-[#FFFFFF] font-medium'
                      : isDark
                      ? 'text-[#CFC8BD] hover:bg-[#3A3733]'
                      : 'text-[#66615A] hover:bg-[#EDE7DD]'
                  }`}
                >
                  {ENVIRONMENTS[envId].label}
                </button>
              ))}
            </div>

            {/* Playback, Zoom & Reset */}
            <div className="flex items-center gap-1 border-l border-[#D8CFC1]/60 pl-3">
              <button
                type="button"
                onClick={() => setIsAutoRotating((v) => !v)}
                aria-label={isAutoRotating ? 'Pause auto-rotate' : 'Auto-rotate model'}
                title={isAutoRotating ? 'Pause orbit' : 'Auto-rotate'}
                className="p-1.5 hover:opacity-100 opacity-75 transition-opacity cursor-pointer"
              >
                {isAutoRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
              <button
                type="button"
                onClick={() => controlsApiRef.current?.zoomBy(0.82)}
                aria-label="Zoom in"
                className="p-1.5 hover:opacity-100 opacity-75 transition-opacity cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => controlsApiRef.current?.zoomBy(1.22)}
                aria-label="Zoom out"
                className="p-1.5 hover:opacity-100 opacity-75 transition-opacity cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleAngle('hero')}
                aria-label="Reset camera"
                className="p-1.5 hover:opacity-100 opacity-75 transition-opacity cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
