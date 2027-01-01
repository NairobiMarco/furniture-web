import { useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, RotateCw, Trash2, Upload } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ProductGalleryImage } from '@/types/admin';
import {
  Button,
  InputField,
  PageHeader,
  Panel,
  SafeImg,
  SelectField,
  StatusText,
} from '@/components/ui/Primitives';

const PRESET_VIEWS: ProductGalleryImage['label'][] = [
  'Front View',
  'Side View',
  'Back View',
  'Detail Close-Up',
  'Lifestyle View',
];

export function Media360Page() {
  const { products, updateProductMedia } = useAdmin();
  const [selectedId, setSelectedId] = useState(products[0]?.id || '');
  const [frameIdx, setFrameIdx] = useState(0);
  const [newUrl, setNewUrl] = useState('');
  const [newLabel, setNewLabel] = useState<ProductGalleryImage['label']>('Lifestyle View');

  const product = products.find((p) => p.id === selectedId) || products[0];
  if (!product) return null;

  const frames = product.sequence360.frames.length > 0 ? product.sequence360.frames : product.gallery.map((g) => g.url);
  const activeFrame = frames[frameIdx % Math.max(1, frames.length)];

  const handleAddGallery = () => {
    const cleanUrl = newUrl.trim();
    if (!cleanUrl) return;
    const next: ProductGalleryImage[] = [
      ...product.gallery,
      {
        id: `img_${Date.now()}`,
        url: cleanUrl,
        label: newLabel,
        sortOrder: product.gallery.length + 1,
      },
    ];
    updateProductMedia(product.id, { gallery: next });
    setNewUrl('');
  };

  const handleRemoveImage = (imageId: string) => {
    const next = product.gallery.filter((g) => g.id !== imageId);
    updateProductMedia(product.id, { gallery: next });
  };

  const handleSetPrimary = (imageId: string) => {
    const next = product.gallery.map((g) => ({ ...g, isPrimary: g.id === imageId }));
    updateProductMedia(product.id, { gallery: next });
  };

  const handleLocalFileAdd = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const urls = Array.from(files).map((f) => URL.createObjectURL(f));
    const nextFrames = [...product.sequence360.frames, ...urls];
    updateProductMedia(product.id, {
      sequence360: {
        ...product.sequence360,
        enabled: true,
        frames: nextFrames,
        frameCount: nextFrames.length,
        updatedAt: new Date().toISOString(),
      },
    });
    setFrameIdx(0);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Images & 360° Media Studio"
        description="Curate gallery angles, primary thumbnails, and interactive 360-degree turntable frame sequences per SKU."
        actions={
          <SelectField
            value={product.id}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setFrameIdx(0);
            }}
            className="w-72"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku})
              </option>
            ))}
          </SelectField>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Product Gallery */}
        <Panel className="lg:col-span-7 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#1F1E1C]">Product Gallery Images</h2>
              <p className="text-xs text-[#78736B] mt-0.5 tabular-nums">
                {product.gallery.length} image{product.gallery.length === 1 ? '' : 's'} attached
              </p>
            </div>
            <StatusText
              label={product.domain === 'home' ? 'Home Furniture' : 'Office Furniture'}
              tone="accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {product.gallery.map((img) => (
              <div key={img.id} className="border border-[#E4DFD6] bg-[#FAF9F6]">
                <SafeImg src={img.url} alt={`${product.name} ${img.label}`} className="w-full aspect-[4/3]" />
                <div className="p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[#1F1E1C] truncate">{img.label}</span>
                    {img.isPrimary && <span className="text-[11px] font-medium text-[#5C402C]">Primary</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#E4DFD6]">
                    {!img.isPrimary ? (
                      <button
                        type="button"
                        onClick={() => handleSetPrimary(img.id)}
                        className="text-[11px] text-[#5C402C] hover:underline cursor-pointer"
                      >
                        Set primary
                      </button>
                    ) : (
                      <span className="text-[11px] text-[#78736B]">Cover image</span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(img.id)}
                      aria-label={`Remove ${img.label}`}
                      className="text-[#78736B] hover:text-[#991B1B] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#E4DFD6] grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <InputField
              label="Image URL (CDN or /images/...)"
              placeholder="https://cdn.example.com/product/side.jpg"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="sm:col-span-6"
            />
            <SelectField
              label="View Label"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value as ProductGalleryImage['label'])}
              className="sm:col-span-4"
            >
              {PRESET_VIEWS.map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </SelectField>
            <Button size="md" onClick={handleAddGallery} className="sm:col-span-2 h-10">
              <Plus className="w-4 h-4" />
              Add
            </Button>
          </div>
        </Panel>

        {/* 360-degree Sequence Manager */}
        <Panel className="lg:col-span-5 p-6 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-[#1F1E1C]">360° Turntable Sequence</h2>
              <p className="text-xs text-[#78736B] mt-0.5 tabular-nums">
                {product.sequence360.enabled
                  ? `${product.sequence360.frameCount} frames configured`
                  : 'Sequence disabled'}
              </p>
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-[#59554F] cursor-pointer">
              <input
                type="checkbox"
                checked={product.sequence360.enabled}
                onChange={(e) =>
                  updateProductMedia(product.id, {
                    sequence360: {
                      ...product.sequence360,
                      enabled: e.target.checked,
                      updatedAt: new Date().toISOString(),
                    },
                  })
                }
              />
              Enabled
            </label>
          </div>

          <div className="border border-[#E4DFD6] bg-[#FAF9F6]">
            <div className="relative aspect-[4/3] overflow-hidden">
              <SafeImg src={activeFrame} alt={`${product.name} 360 preview`} className="w-full h-full" />
              <div className="absolute bottom-3 left-3 bg-white/95 border border-[#E4DFD6] px-2.5 py-1 text-[11px] font-mono-num text-[#1F1E1C] flex items-center gap-1.5">
                <RotateCw className="w-3 h-3 text-[#5C402C]" />
                Frame {(frameIdx % Math.max(1, frames.length)) + 1} / {frames.length}
              </div>
            </div>
            <div className="p-3 flex items-center gap-3 border-t border-[#E4DFD6]">
              <button
                type="button"
                onClick={() => setFrameIdx((i) => (i - 1 + frames.length) % Math.max(1, frames.length))}
                className="p-1.5 border border-[#D0C8BC] bg-white hover:bg-[#FAF9F6] cursor-pointer"
                aria-label="Previous frame"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <input
                type="range"
                min={0}
                max={Math.max(0, frames.length - 1)}
                value={Math.min(frameIdx, Math.max(0, frames.length - 1))}
                onChange={(e) => setFrameIdx(Number(e.target.value))}
                className="flex-1 accent-[#5C402C]"
                aria-label="Scrub 360 frames"
              />
              <button
                type="button"
                onClick={() => setFrameIdx((i) => (i + 1) % Math.max(1, frames.length))}
                className="p-1.5 border border-[#D0C8BC] bg-white hover:bg-[#FAF9F6] cursor-pointer"
                aria-label="Next frame"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InputField
              label="Frame Prefix"
              value={product.sequence360.framePrefix}
              onChange={(e) =>
                updateProductMedia(product.id, {
                  sequence360: { ...product.sequence360, framePrefix: e.target.value },
                })
              }
            />
            <InputField
              label="Drag Sensitivity"
              type="number"
              min={1}
              max={20}
              value={product.sequence360.dragSensitivity}
              onChange={(e) =>
                updateProductMedia(product.id, {
                  sequence360: {
                    ...product.sequence360,
                    dragSensitivity: Number(e.target.value) || 6,
                  },
                })
              }
            />
          </div>

          <label className="flex flex-col items-center justify-center border border-dashed border-[#C7BEB1] bg-[#FAF9F6] py-6 px-4 text-center cursor-pointer hover:border-[#5C402C]">
            <Upload className="w-5 h-5 text-[#5C402C] mb-2" />
            <span className="text-xs font-medium text-[#1F1E1C]">Preview local 360° image frames</span>
            <span className="text-[11px] text-[#78736B] mt-1">
              Select ordered JPG/PNG/WebP frames (uploads route to shared backend CDN in production)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleLocalFileAdd(e.target.files)}
            />
          </label>
        </Panel>
      </div>
    </div>
  );
}
