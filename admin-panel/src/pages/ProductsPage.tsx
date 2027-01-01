import React, { useMemo, useState } from 'react';
import { Download, Edit3, Plus, Search, Trash2 } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { AdminProduct, FurnitureDomain } from '@/types/admin';
import { exportToCsv, formatINR, slugify } from '@/utils/format';
import {
  Button,
  EmptyState,
  InputField,
  Modal,
  PageHeader,
  Panel,
  SafeImg,
  SegmentedTabs,
  SelectField,
  StatusText,
  statusTone,
  TextareaField,
} from '@/components/ui/Primitives';

const EMPTY_FORM: Partial<AdminProduct> = {
  name: '',
  sku: '',
  domain: 'home',
  categoryName: 'Sofas',
  categorySlug: 'sofas',
  collection: 'Monolith',
  price: 95000,
  originalPrice: 110000,
  taxPercent: 18,
  stockCount: 5,
  reorderLevel: 3,
  leadTimeWeeks: '3–4 weeks',
  status: 'Active',
  shortDescription: '',
  dimensionsLabel: '200 × 90 × 76 cm',
  weightKg: 60,
  warehouseLocation: 'Bengaluru Atelier',
};

export function ProductsPage() {
  const { products, upsertProduct, deleteProduct } = useAdmin();
  const [domainFilter, setDomainFilter] = useState<'all' | FurnitureDomain>('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Partial<AdminProduct> | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (domainFilter !== 'all' && p.domain !== domainFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q)
      );
    });
  }, [products, domainFilter, query]);

  const homeCount = products.filter((p) => p.domain === 'home').length;
  const officeCount = products.filter((p) => p.domain === 'office').length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.name?.trim() || !editing.sku?.trim()) return;
    const now = new Date().toISOString();
    const isNew = !editing.id;
    const record: AdminProduct = {
      id: editing.id || `prod-${Date.now()}`,
      sku: editing.sku.trim().toUpperCase(),
      slug: editing.slug || slugify(editing.name),
      name: editing.name.trim(),
      domain: editing.domain || 'home',
      categoryName: editing.categoryName || 'Sofas',
      categorySlug: slugify(editing.categoryName || 'sofas'),
      collection: editing.collection || 'Monolith',
      price: Number(editing.price) || 0,
      originalPrice: Number(editing.originalPrice) || Number(editing.price) || 0,
      taxPercent: Number(editing.taxPercent) || 18,
      stockCount: Number(editing.stockCount) || 0,
      reorderLevel: Number(editing.reorderLevel) || 3,
      reservedCount: editing.reservedCount || 0,
      warehouseLocation: editing.warehouseLocation || 'Bengaluru Atelier',
      leadTimeWeeks: editing.leadTimeWeeks || '3–4 weeks',
      status: editing.status || 'Active',
      badge: editing.badge,
      rating: editing.rating || 4.8,
      reviewCount: editing.reviewCount || 0,
      shortDescription: editing.shortDescription || '',
      materials: editing.materials || ['Solid American Walnut'],
      dimensionsLabel: editing.dimensionsLabel || '200 × 90 × 76 cm',
      weightKg: Number(editing.weightKg) || 50,
      gallery: editing.gallery || [
        {
          id: `img-${Date.now()}`,
          url:
            editing.domain === 'office'
              ? '/images/office_hero_executive_1798825487831.jpg'
              : '/images/sofa_boucle_walnut_1798824461831.jpg',
          label: 'Front View',
          sortOrder: 1,
          isPrimary: true,
        },
      ],
      sequence360: editing.sequence360 || {
        enabled: false,
        frameCount: 0,
        dragSensitivity: 6,
        framePrefix: slugify(editing.name),
        frames: [],
        updatedAt: now,
      },
      model3D: editing.model3D || {
        enabled: false,
        format: 'procedural',
        fileName: 'pending.glb',
        url: '',
        fileSizeBytes: 0,
        dracoCompressed: false,
        polygonCount: 0,
        autoRotate: false,
        enablePan: true,
        scale: 1,
        viewerBackground: 'ivory',
        modelType: editing.domain === 'office' ? 'office_desk' : 'sofa',
        updatedAt: now,
      },
      createdAt: isNew ? now : editing.createdAt || now,
      updatedAt: now,
    };
    upsertProduct(record);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products (Home & Office)"
        description="Manage residential and corporate furniture SKUs, pricing, GST slabs, finishes, and media readiness."
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                exportToCsv(
                  'aaranya-products.csv',
                  filtered.map((p) => ({
                    SKU: p.sku,
                    Name: p.name,
                    Domain: p.domain,
                    Category: p.categoryName,
                    Price_INR: p.price,
                    Stock: p.stockCount,
                    Has_360: p.sequence360.enabled,
                    Has_3D: p.model3D.enabled,
                    Status: p.status,
                  }))
                )
              }
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
            <Button size="sm" onClick={() => setEditing({ ...EMPTY_FORM })}>
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </Button>
          </>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SegmentedTabs
          value={domainFilter}
          onChange={setDomainFilter}
          options={[
            { value: 'all', label: 'All Furniture', count: products.length },
            { value: 'home', label: 'Home Furniture', count: homeCount },
            { value: 'office', label: 'Office Furniture', count: officeCount },
          ]}
        />
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#78736B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SKU, name, category…"
            className="w-full h-9 pl-9 pr-3 bg-white border border-[#D0C8BC] text-xs text-[#1F1E1C] focus:border-[#5C402C] focus:outline-none"
          />
        </div>
      </div>

      <Panel className="overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title="No matching products"
            description="Adjust the domain filter or search term, or add a new furniture SKU."
            action={
              <Button size="sm" onClick={() => setEditing({ ...EMPTY_FORM })}>
                Add Product
              </Button>
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                  <th className="py-3 px-6">Product</th>
                  <th className="py-3 px-4">Domain / Category</th>
                  <th className="py-3 px-4">Media</th>
                  <th className="py-3 px-4 text-right">Stock</th>
                  <th className="py-3 px-4 text-right">Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-xs">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-6">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <SafeImg
                          src={p.gallery[0]?.url}
                          alt={p.name}
                          className="w-11 h-11 shrink-0 border border-[#E4DFD6]"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-[#1F1E1C] truncate">{p.name}</p>
                          <p className="text-[11px] font-mono-num text-[#78736B]">
                            {p.sku} · {p.collection}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[#59554F] whitespace-nowrap">
                      {p.domain === 'home' ? 'Home' : 'Office'} · {p.categoryName}
                    </td>
                    <td className="py-3 px-4 text-[#59554F] whitespace-nowrap tabular-nums">
                      {p.gallery.length} img · {p.sequence360.enabled ? `${p.sequence360.frameCount}f 360°` : 'No 360°'} ·{' '}
                      {p.model3D.enabled ? p.model3D.format.toUpperCase() : 'No 3D'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num whitespace-nowrap">
                      <span className={p.stockCount === 0 ? 'text-[#991B1B]' : p.stockCount <= p.reorderLevel ? 'text-[#92400E]' : 'text-[#1F1E1C]'}>
                        {p.stockCount}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                      {formatINR(p.price)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText label={p.status} tone={statusTone(p.status)} />
                    </td>
                    <td className="py-3 px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setEditing(p)}
                          aria-label={`Edit ${p.name}`}
                          className="p-1.5 text-[#59554F] hover:text-[#1F1E1C] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 text-[#78736B] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? 'Edit Product' : 'Add New Product'}
        subtitle="Changes sync through /admin/products when VITE_API_BASE_URL is connected."
        onClose={() => setEditing(null)}
        wide
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Product Name"
                required
                value={editing.name || ''}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
              <InputField
                label="SKU"
                required
                placeholder="AA-SOF-0110"
                value={editing.sku || ''}
                onChange={(e) => setEditing({ ...editing, sku: e.target.value })}
              />
              <SelectField
                label="Domain"
                value={editing.domain || 'home'}
                onChange={(e) => setEditing({ ...editing, domain: e.target.value as FurnitureDomain })}
              >
                <option value="home">Home Furniture</option>
                <option value="office">Office Furniture</option>
              </SelectField>
              <InputField
                label="Category"
                required
                value={editing.categoryName || ''}
                onChange={(e) => setEditing({ ...editing, categoryName: e.target.value })}
              />
              <InputField
                label="Collection"
                value={editing.collection || ''}
                onChange={(e) => setEditing({ ...editing, collection: e.target.value })}
              />
              <SelectField
                label="Catalog Status"
                value={editing.status || 'Active'}
                onChange={(e) =>
                  setEditing({ ...editing, status: e.target.value as AdminProduct['status'] })
                }
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Archived">Archived</option>
              </SelectField>
              <InputField
                label="Selling Price (INR)"
                type="number"
                min={0}
                required
                value={editing.price ?? 0}
                onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })}
              />
              <InputField
                label="MRP / Original Price (INR)"
                type="number"
                min={0}
                value={editing.originalPrice ?? 0}
                onChange={(e) => setEditing({ ...editing, originalPrice: Number(e.target.value) })}
              />
              <InputField
                label="Available Stock"
                type="number"
                min={0}
                value={editing.stockCount ?? 0}
                onChange={(e) => setEditing({ ...editing, stockCount: Number(e.target.value) })}
              />
              <InputField
                label="Reorder Level"
                type="number"
                min={0}
                value={editing.reorderLevel ?? 3}
                onChange={(e) => setEditing({ ...editing, reorderLevel: Number(e.target.value) })}
              />
              <InputField
                label="Dimensions"
                value={editing.dimensionsLabel || ''}
                onChange={(e) => setEditing({ ...editing, dimensionsLabel: e.target.value })}
              />
              <InputField
                label="Lead Time"
                value={editing.leadTimeWeeks || ''}
                onChange={(e) => setEditing({ ...editing, leadTimeWeeks: e.target.value })}
              />
            </div>
            <TextareaField
              label="Short Description"
              rows={3}
              value={editing.shortDescription || ''}
              onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Product</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
