import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface Product360ViewerProps {
  frames: string[];
  productName: string;
  initialFrame?: number;
  dragSensitivity?: number;
  heightClass?: string;
  onError?: () => void;
}

/**
 * Authentic sequential-frame 360° turntable viewer.
 * Never rotates a single image — requires at least 2 real turntable frames.
 */
export function Product360Viewer({
  frames,
  productName,
  initialFrame = 0,
  dragSensitivity = 10,
  heightClass = 'h-[460px] sm:h-[560px]',
  onError,
}: Product360ViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; startFrame: number }>({
    active: false,
    startX: 0,
    startFrame: 0,
  });

  const [validFrames, setValidFrames] = useState<string[]>([]);
  const [loadedCount, setLoadedCount] = useState(0);
  const [ready, setReady] = useState(false);
  const [frameIdx, setFrameIdx] = useState(0);
  const [autoSpin, setAutoSpin] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalFrames = frames.length;

  useEffect(() => {
    if (totalFrames < 2) {
      setReady(false);
      setValidFrames([]);
      return;
    }

    let cancelled = false;
    setReady(false);
    setLoadedCount(0);

    const results: Array<string | null> = new Array(totalFrames).fill(null);
    let completed = 0;

    frames.forEach((src, idx) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => {
        if (cancelled) return;
        results[idx] = src;
        completed += 1;
        setLoadedCount(completed);
        if (completed === totalFrames) {
          const ok = results.filter((u): u is string => Boolean(u));
          if (ok.length < 2) {
            onError?.();
          }
          setValidFrames(ok);
          setFrameIdx(Math.min(Math.max(initialFrame, 0), Math.max(ok.length - 1, 0)));
          setReady(true);
        }
      };
      img.onerror = () => {
        if (cancelled) return;
        completed += 1;
        setLoadedCount(completed);
        if (completed === totalFrames) {
          const ok = results.filter((u): u is string => Boolean(u));
          if (ok.length < 2) {
            onError?.();
          }
          setValidFrames(ok);
          setFrameIdx(0);
          setReady(true);
        }
      };
      img.src = src;
    });

    return () => {
      cancelled = true;
    };
  }, [frames, totalFrames, initialFrame, onError]);

  const stepFrame = useCallback(
    (delta: number) => {
      setValidFrames((current) => {
        if (current.length > 1) {
          setFrameIdx((prev) => (prev + delta + current.length) % current.length);
        }
        return current;
      });
    },
    []
  );

  useEffect(() => {
    if (!autoSpin || !ready || validFrames.length < 2) return;
    const timer = window.setInterval(() => {
      setFrameIdx((prev) => (prev + 1) % validFrames.length);
    }, 110);
    return () => window.clearInterval(timer);
  }, [autoSpin, ready, validFrames.length]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ready || validFrames.length < 2) return;
    setAutoSpin(false);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startFrame: frameIdx,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.active || validFrames.length < 2) return;
    const dx = e.clientX - dragStateRef.current.startX;
    const pxPerFrame = Math.max(4, dragSensitivity);
    const frameDelta = Math.round(dx / pxPerFrame);
    const nextIdx =
      ((dragStateRef.current.startFrame - frameDelta) % validFrames.length + validFrames.length) %
      validFrames.length;
    setFrameIdx(nextIdx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setAutoSpin(false);
      stepFrame(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setAutoSpin(false);
      stepFrame(1);
    }
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      else await document.exitFullscreen();
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  if (totalFrames < 2 || (ready && validFrames.length < 2)) {
    return (
      <div className={`w-full ${heightClass} bg-[#EDE7DD] border border-[#DDD5C9] flex flex-col items-center justify-center p-8 text-center`}>
        <RotateCw className="w-6 h-6 text-[#74543C] mb-3" strokeWidth={1.5} />
        <p className="font-serif text-2xl text-[#242321]">360° sequence unavailable</p>
        <p className="text-xs text-[#66615A] mt-2 max-w-sm">
          Full turntable photography has not yet been uploaded for this edition. Please browse the high-resolution gallery or interactive 3D view.
        </p>
      </div>
    );
  }

  const loadPercent = Math.round((loadedCount / totalFrames) * 100);
  const currentUrl = validFrames[frameIdx];

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`360-degree turntable viewer for ${productName}. Use left and right arrow keys or drag horizontally to rotate.`}
      className={`relative w-full ${
        isFullscreen ? 'h-screen w-screen fixed inset-0 z-50' : heightClass
      } bg-[#F7F4EF] overflow-hidden select-none focus:outline-none focus:ring-1 focus:ring-[#74543C]`}
    >
      {/* Preloading progress overlay */}
      {!ready && (
        <div className="absolute inset-0 z-20 bg-[#F7F4EF] flex flex-col items-center justify-center p-6 text-center">
          <RotateCw className="w-6 h-6 text-[#B69A70] animate-spin mb-4" strokeWidth={1.5} />
          <p className="font-serif text-xl text-[#242321]">Loading 360° turntable frames</p>
          <div className="w-48 h-[2px] bg-[#EDE7DD] mt-4 overflow-hidden">
            <div
              className="h-full bg-[#74543C] transition-all duration-150"
              style={{ width: `${loadPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-[#66615A] mt-2 tabular-nums">
            {loadedCount} / {totalFrames} frames ({loadPercent}%)
          </p>
        </div>
      )}

      {/* Draggable image surface */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="w-full h-full flex items-center justify-center cursor-ew-resize touch-none"
      >
        {currentUrl && (
          <img
            src={currentUrl}
            alt={`${productName} 360° frame ${frameIdx + 1} of ${validFrames.length}`}
            draggable={false}
            referrerPolicy="no-referrer"
            className={`max-w-full max-h-full object-contain transition-transform duration-300 ${
              zoomed ? 'scale-150' : 'scale-100'
            }`}
          />
        )}
      </div>

      {/* Top Metadata Strip */}
      <div className="pointer-events-none absolute top-4 left-5 right-5 flex items-center justify-between gap-4 text-[#242321]">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium">360° Turntable</span>
          <span aria-hidden="true" className="opacity-45">·</span>
          <span className="opacity-75 hidden sm:inline">Drag horizontally to rotate</span>
        </div>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#D8CFC1] bg-[#FFFFFF] text-[#242321] hover:border-[#74543C] transition-colors cursor-pointer"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Open fullscreen 360° view'}
        >
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isFullscreen ? 'Exit' : 'Fullscreen'}</span>
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-[#FFFFFF] border border-[#DCD4C8] px-3 py-2 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAutoSpin(false);
            stepFrame(-1);
          }}
          aria-label="Previous angle"
          className="p-1.5 text-[#242321] hover:bg-[#EDE7DD] transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setAutoSpin((v) => !v)}
          aria-label={autoSpin ? 'Pause rotation' : 'Play 360° rotation'}
          className="px-2.5 py-1 inline-flex items-center gap-1.5 text-xs font-medium bg-[#74543C] text-[#FFFFFF] hover:bg-[#5E422E] transition-colors cursor-pointer"
        >
          {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{autoSpin ? 'Pause' : 'Spin'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAutoSpin(false);
            stepFrame(1);
          }}
          aria-label="Next angle"
          className="p-1.5 text-[#242321] hover:bg-[#EDE7DD] transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        <span className="border-l border-[#DCD4C8] pl-3 pr-1 text-[11px] text-[#66615A] tabular-nums whitespace-nowrap">
          Frame {frameIdx + 1} / {validFrames.length}
        </span>

        <button
          type="button"
          onClick={() => setZoomed((z) => !z)}
          aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
          className="p-1.5 border-l border-[#DCD4C8] pl-2.5 text-[#242321] hover:text-[#74543C] transition-colors cursor-pointer"
        >
          {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
