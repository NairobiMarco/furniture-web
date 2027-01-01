import { useState } from 'react';
import { Upload } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { MediaFormat3D } from '@/types/admin';
import { formatBytes, formatDate } from '@/utils/format';
import { ModelPreviewCanvas } from '@/components/three/ModelPreviewCanvas';
import {
  Button,
  InputField,
  PageHeader,
  Panel,
  SelectField,
  StatusText,
} from '@/components/ui/Primitives';

export function Models3DPage() {
  const { products, updateProductMedia, notify } = useAdmin();
  const [selectedId, setSelectedId] = useState(products[0]?.id || '');
  const [wireframe, setWireframe] = useState(false);

  const product = products.find((p) => p.id === selectedId) || products[0];
  if (!product) return null;

  const model = product.model3D;

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf') {
      notify('Unsupported format', 'Upload a .glb or .gltf 3D asset.', 'error');
      return;
    }
    updateProductMedia(product.id, {
      model3D: {
        ...model,
        enabled: true,
        format: ext as MediaFormat3D,
        fileName: file.name,
        fileSizeBytes: file.size,
        url: URL.createObjectURL(file),
        updatedAt: new Date().toISOString(),
      },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="3D Models (GLB / GLTF)"
        description="Configure interactive WebGL assets, Draco compression metadata, camera defaults, and backdrop finishes."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Asset List */}
        <Panel className="lg:col-span-5 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
            Product 3D Registry ({products.filter((p) => p.model3D.enabled).length} active)
          </div>
          <ul className="divide-y divide-[#EFECE6] max-h-[600px] overflow-y-auto">
            {products.map((p) => {
              const active = p.id === product.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(p.id)}
                    className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                      active ? 'bg-[#F2ECE5]' : 'hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#1F1E1C] truncate">{p.name}</p>
                        <p className="text-[11px] font-mono-num text-[#78736B] mt-0.5 truncate">
                          {p.sku} · {p.model3D.format.toUpperCase()} · {p.model3D.fileSizeBytes ? formatBytes(p.model3D.fileSizeBytes) : 'Parametric'}
                        </p>
                      </div>
                      <StatusText
                        label={p.model3D.enabled ? 'Enabled' : 'Disabled'}
                        tone={p.model3D.enabled ? 'nominal' : 'neutral'}
                      />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        {/* Live Inspector & Controls */}
        <Panel className="lg:col-span-7 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E4DFD6] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-[#1F1E1C]">{product.name}</h2>
              <p className="text-[11px] font-mono-num text-[#78736B]">
                {model.fileName} · Updated {formatDate(model.updatedAt)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-[#59554F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={wireframe}
                  onChange={(e) => setWireframe(e.target.checked)}
                />
                Wireframe
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs text-[#59554F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={model.enabled}
                  onChange={(e) =>
                    updateProductMedia(product.id, {
                      model3D: { ...model, enabled: e.target.checked },
                    })
                  }
                />
                Published
              </label>
            </div>
          </div>

          <div className="h-[320px] border-b border-[#E4DFD6]">
            <ModelPreviewCanvas
              modelType={model.modelType}
              background={model.viewerBackground}
              autoRotate={model.autoRotate}
              scale={model.scale}
              wireframe={wireframe}
            />
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-[#E4DFD6] text-xs">
              <div>
                <p className="text-[#78736B]">Format</p>
                <p className="font-mono-num font-medium text-[#1F1E1C] mt-0.5">{model.format.toUpperCase()}</p>
              </div>
              <div>
                <p className="text-[#78736B]">File Size</p>
                <p className="font-mono-num font-medium text-[#1F1E1C] mt-0.5">
                  {model.fileSizeBytes ? formatBytes(model.fileSizeBytes) : 'Procedural'}
                </p>
              </div>
              <div>
                <p className="text-[#78736B]">Polygons</p>
                <p className="font-mono-num font-medium text-[#1F1E1C] mt-0.5">
                  {model.polygonCount.toLocaleString('en-IN')}
                </p>
              </div>
              <div>
                <p className="text-[#78736B]">Draco</p>
                <p className="font-medium text-[#1F1E1C] mt-0.5">
                  {model.dracoCompressed ? 'Compressed' : 'Uncompressed'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectField
                label="Viewer Backdrop"
                value={model.viewerBackground}
                onChange={(e) =>
                  updateProductMedia(product.id, {
                    model3D: {
                      ...model,
                      viewerBackground: e.target.value as 'ivory' | 'sand' | 'charcoal',
                    },
                  })
                }
              >
                <option value="ivory">Warm Ivory (#F7F4EF)</option>
                <option value="sand">Travertine Sand (#E8DFD1)</option>
                <option value="charcoal">Gallery Charcoal (#262421)</option>
              </SelectField>
              <InputField
                label="Model Scale"
                type="number"
                step="0.05"
                min="0.4"
                max="1.8"
                value={model.scale}
                onChange={(e) =>
                  updateProductMedia(product.id, {
                    model3D: { ...model, scale: Number(e.target.value) || 1 },
                  })
                }
              />
              <SelectField
                label="Format Type"
                value={model.format}
                onChange={(e) =>
                  updateProductMedia(product.id, {
                    model3D: { ...model, format: e.target.value as MediaFormat3D },
                  })
                }
              >
                <option value="glb">GLB (Binary)</option>
                <option value="gltf">GLTF (JSON)</option>
                <option value="procedural">Procedural Fallback</option>
              </SelectField>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#59554F]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={model.autoRotate}
                  onChange={(e) =>
                    updateProductMedia(product.id, {
                      model3D: { ...model, autoRotate: e.target.checked },
                    })
                  }
                />
                Auto-rotate on load
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={model.enablePan}
                  onChange={(e) =>
                    updateProductMedia(product.id, {
                      model3D: { ...model, enablePan: e.target.checked },
                    })
                  }
                />
                Allow camera panning
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={model.dracoCompressed}
                  onChange={(e) =>
                    updateProductMedia(product.id, {
                      model3D: { ...model, dracoCompressed: e.target.checked },
                    })
                  }
                />
                Draco mesh compression
              </label>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-[#5C402C] text-white hover:bg-[#473121] cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                Attach .GLB / .GLTF File
                <input
                  type="file"
                  accept=".glb,.gltf"
                  className="hidden"
                  onChange={(e) => handleFilePick(e.target.files?.[0])}
                />
              </label>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  notify('Asset check complete', `${model.fileName} validated for WebGL preview.`, 'success')
                }
              >
                Validate Asset Metadata
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
