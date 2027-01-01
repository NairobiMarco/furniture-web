import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronUp,
  Maximize2,
  Minimize2,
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
}

const ENVIRONMENTS: Record<
  StudioEnvironmentId,
  { label: string; bg: string; floor: string; keyIntensity: number; hemiIntensity: number; rimColor: string; dark: boolean }
> = {
  ivory: {
    label: 'Daylight',
    bg: '#F4F0E9',
    floor: '#EBE4D9',
    keyIntensity: 2.35,
    hemiIntensity: 1.05,
    rimColor: '#E5EEF8',
    dark: false,
  },
  sand: {
    label: 'Atelier',
    bg: '#E6DACA',
    floor: '#DACBB0',
    keyIntensity: 2.2,
    hemiIntensity: 0.95,
    rimColor: '#FFF0D8',
    dark: false,
  },
  charcoal: {
    label: 'Evening',
    bg: '#1E1D1B',
    floor: '#282623',
    keyIntensity: 2.5,
    hemiIntensity: 0.65,
    rimColor: '#D6C4AF',
    dark: true,
  },
};

// Reuse pure math objects outside animation frames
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

export function Furniture3DViewer({
  modelType,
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
}: Furniture3DViewerProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [environment, setEnvironment] = useState<StudioEnvironmentId>('ivory');
  const [dockOpen, setDockOpen] = useState(showDockByDefault);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeAngle, setActiveAngle] = useState<'hero' | 'front' | 'side' | 'top'>('hero');

  const controlsApiRef = useRef<{
    setCameraPreset: (preset: 'hero' | 'front' | 'side' | 'top') => void;
    zoomBy: (factor: number) => void;
    updateModel: (
      type: FurnitureModelType,
      uHex: string,
      wHex: string,
      mKind: Furniture3DViewerProps['materialKind']
    ) => void;
    updateEnvironment: (envId: StudioEnvironmentId) => void;
  } | null>(null);

  const initialPropsRef = useRef({ modelType, upholsteryHex, woodHex, materialKind, environment });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    const isSoftwareGl = detectSoftwareWebGL();

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      setLoading(false);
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
    scene.fog = new THREE.Fog(initEnv.bg, 7.5, 18);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 45);
    camera.position.set(2.9, 1.5, 3.4);

    // Mandatory studio environment map via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    // Balanced warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight('#F7F9FC', '#B6A38C', initEnv.hemiIntensity);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFF5E6', initEnv.keyIntensity);
    keyLight.position.set(4.5, 6.2, 4.0);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    const d = 3.2;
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
      const softbox = new THREE.RectAreaLight('#FFFBF2', 1.9, 3.8, 2.4);
      softbox.position.set(0, 3.8, 2.8);
      softbox.lookAt(0, 0.4, 0);
      scene.add(softbox);
      rectLights.push(softbox);
    }

    // Studio seamless floor plane
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#E8DED0'),
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.004;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Contact shadow grounding plane
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(1, 1);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.001;
    scene.add(shadowPlane);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 0.95;
    controls.maxDistance = 7.2;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minPolarAngle = 0.14;

    let currentBuilt: BuiltFurnitureModel | null = null;
    let transitioning = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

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
      if (renderBusy) {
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
          if (renderDirty || transitioning) {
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

    const mountModel = (
      type: FurnitureModelType,
      uHex: string,
      wHex: string,
      mKind: Furniture3DViewerProps['materialKind'],
      resetCam = false
    ) => {
      if (currentBuilt) {
        scene.remove(currentBuilt.group);
        currentBuilt.dispose();
      }
      currentBuilt = buildFurnitureModel(type, {
        upholsteryHex: uHex,
        woodHex: wHex,
        materialKind: mKind || 'boucle',
        maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
      });
      scene.add(currentBuilt.group);
      shadowPlane.scale.set(currentBuilt.shadowScale[0], currentBuilt.shadowScale[1], 1);

      if (resetCam) {
        camera.position.copy(currentBuilt.defaultCameraPos);
        controls.target.copy(currentBuilt.target);
        _targetCam.copy(currentBuilt.defaultCameraPos);
        _targetLook.copy(currentBuilt.target);
        controls.update();
      }
      requestRender();
    };

    const setCameraPreset = (preset: 'hero' | 'front' | 'side' | 'top') => {
      if (!currentBuilt) return;
      const base = currentBuilt.defaultCameraPos;
      const dist = base.distanceTo(currentBuilt.target);
      _targetLook.copy(currentBuilt.target);
      if (preset === 'hero') {
        _targetCam.copy(base);
      } else if (preset === 'front') {
        _targetCam.set(currentBuilt.target.x, currentBuilt.target.y + 0.35, currentBuilt.target.z + dist * 0.96);
      } else if (preset === 'side') {
        _targetCam.set(currentBuilt.target.x + dist * 0.98, currentBuilt.target.y + 0.32, currentBuilt.target.z);
      } else {
        _targetCam.set(currentBuilt.target.x, currentBuilt.target.y + dist * 1.12, currentBuilt.target.z + 0.35);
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
      scene.fog = new THREE.Fog(cfg.bg, 7.5, 18);
      floorMat.color.set(envId === 'sand' ? '#DFD1BF' : cfg.floor);
      keyLight.intensity = cfg.keyIntensity;
      hemiLight.intensity = cfg.hemiIntensity;
      rimLight.color.set(cfg.rimColor);
      shadowMat.opacity = cfg.dark ? 0.9 : 0.72;
      requestRender();
    };

    controlsApiRef.current = {
      setCameraPreset,
      zoomBy,
      updateModel: (t, u, w, m) => mountModel(t, u, w, m, false),
      updateEnvironment,
    };

    mountModel(
      initialPropsRef.current.modelType,
      initialPropsRef.current.upholsteryHex,
      initialPropsRef.current.woodHex,
      initialPropsRef.current.materialKind,
      true
    );

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    setLoading(false);
    requestRender();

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
      resizeObserver.disconnect();
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      controls.dispose();
      currentBuilt?.dispose();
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
    controlsApiRef.current?.updateModel(modelType, upholsteryHex, woodHex, materialKind);
  }, [modelType, upholsteryHex, woodHex, materialKind]);

  useEffect(() => {
    controlsApiRef.current?.updateEnvironment(environment);
  }, [environment]);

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
    controlsApiRef.current?.setCameraPreset(angle);
  };

  const isDark = ENVIRONMENTS[environment].dark;

  if (webglError) {
    return (
      <div className={`relative w-full ${heightClass} bg-[#E8DED0] overflow-hidden flex flex-col items-center justify-center p-6 text-center`}>
        {fallbackImage && (
          <img
            src={fallbackImage}
            alt={productName}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover absolute inset-0"
          />
        )}
        <div className="relative z-10 bg-[#F7F4EF]/95 px-6 py-4 border border-[#DDD5C9] max-w-sm">
          <p className="font-serif text-xl text-[#252525]">Interactive preview unavailable</p>
          <p className="text-xs text-[#66615A] mt-1">Showing high-resolution studio photography instead.</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative w-full ${
        isFullscreen ? 'h-screen w-screen fixed inset-0 z-50' : heightClass
      } overflow-hidden select-none ${isDark ? 'bg-[#1E1D1B]' : 'bg-[#F4F0E9]'}`}
    >
      {/* Dedicated empty container for WebGL canvas */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" aria-label={`Interactive 3D view of ${productName}`} />

      {/* Top minimal unboxed info */}
      <div
        className={`pointer-events-none absolute top-4 left-5 right-5 flex items-center justify-between gap-4 ${
          isDark ? 'text-[#EAE3D8]' : 'text-[#252525]'
        }`}
      >
        <div className="flex items-center gap-2 text-xs tracking-wide">
          <span className="font-medium">Interactive 3D Studio</span>
          <span aria-hidden="true" className="opacity-45">·</span>
          <span className="opacity-75 hidden sm:inline">Drag to rotate 360°, scroll to zoom</span>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className={`pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isDark
              ? 'border-[#3D3A35] bg-[#262421] text-[#F7F4EF] hover:border-[#C4A56B]'
              : 'border-[#D8CFC1] bg-[#FAF8F4] text-[#252525] hover:border-[#634633]'
          }`}
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen 3D view'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      </div>

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F4F0E9] z-20">
          <div className="w-10 h-px bg-[#634633] mb-4" />
          <p className="font-serif text-xl text-[#252525]">Preparing 3D studio</p>
          <p className="text-xs text-[#66615A] mt-1">Calibrating timber grain & natural light</p>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute bottom-4 left-0 right-0 flex flex-col items-center px-3 z-10">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-medium tracking-wide border transition-colors cursor-pointer ${
            isDark
              ? 'bg-[#262421] border-[#3C3934] text-[#E8DED0] hover:text-white'
              : 'bg-[#FAF8F4] border-[#DCD4C8] text-[#4E4840] hover:text-[#252525]'
          }`}
        >
          {dockOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
          {dockOpen ? 'Hide Controls' : 'Studio Controls'}
        </button>

        {dockOpen && (
          <div
            className={`pointer-events-auto w-full max-w-[820px] border px-3 py-2.5 flex flex-wrap items-center justify-between gap-3 ${
              isDark
                ? 'bg-[#24221F] border-[#3C3934] text-[#F0EAE1]'
                : 'bg-[#FAF8F4] border-[#DCD4C8] text-[#252525]'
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
                        ? 'bg-[#E8DED0] text-[#252525] font-medium'
                        : 'bg-[#634633] text-[#F7F4EF] font-medium'
                      : isDark
                      ? 'text-[#CFC8BD] hover:bg-[#33302C]'
                      : 'text-[#66615A] hover:bg-[#EDE6DB]'
                  }`}
                >
                  {angle === 'hero' ? '3/4' : angle}
                </button>
              ))}
            </div>

            {/* Optional Swatch Switcher */}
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
                        ? 'ring-2 ring-offset-1 ring-[#634633] scale-110 border-white'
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
                        ? 'bg-[#E8DED0] text-[#252525] font-medium'
                        : 'bg-[#252525] text-[#F7F4EF] font-medium'
                      : isDark
                      ? 'text-[#CFC8BD] hover:bg-[#33302C]'
                      : 'text-[#66615A] hover:bg-[#EDE6DB]'
                  }`}
                >
                  {ENVIRONMENTS[envId].label}
                </button>
              ))}
            </div>

            {/* Zoom & Reset */}
            <div className="flex items-center gap-1 border-l border-[#D8CFC1]/60 pl-3">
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
