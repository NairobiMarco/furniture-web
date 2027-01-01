import React, { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { CmsBanner, CmsPage } from '@/types/admin';
import { formatDate } from '@/utils/format';
import {
  Button,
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

export function CmsPageView() {
  const { banners, pages, upsertBanner, deleteBanner, upsertPage } = useAdmin();
  const [tab, setTab] = useState<'banners' | 'pages'>('banners');
  const [editBanner, setEditBanner] = useState<Partial<CmsBanner> | null>(null);
  const [editPage, setEditPage] = useState<CmsPage | null>(null);

  const handleSaveBanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBanner || !editBanner.title?.trim()) return;
    upsertBanner({
      id: editBanner.id || `bnr_${Date.now()}`,
      placement: editBanner.placement || 'Home Hero',
      title: editBanner.title.trim(),
      subtitle: editBanner.subtitle || '',
      ctaLabel: editBanner.ctaLabel || 'Explore',
      ctaPath: editBanner.ctaPath || '/products',
      imageUrl: editBanner.imageUrl || '',
      status: editBanner.status || 'Draft',
      updatedAt: new Date().toISOString(),
    });
    setEditBanner(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Website CMS"
        description="Control hero banners, editorial splits, announcement bars, and SEO metadata for storefront pages."
        actions={
          tab === 'banners' ? (
            <Button
              size="sm"
              onClick={() =>
                setEditBanner({
                  placement: 'Home Hero',
                  title: '',
                  subtitle: '',
                  ctaLabel: 'Explore Collection',
                  ctaPath: '/products',
                  imageUrl: '/images/hero_living_sanctuary_1798824461446.jpg',
                  status: 'Draft',
                })
              }
            >
              <Plus className="w-3.5 h-3.5" />
              New Banner
            </Button>
          ) : undefined
        }
      />

      <SegmentedTabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'banners', label: 'Hero & Editorial Banners', count: banners.length },
          { value: 'pages', label: 'Pages & SEO', count: pages.length },
        ]}
      />

      {tab === 'banners' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {banners.map((b) => (
            <Panel key={b.id} className="overflow-hidden flex flex-col">
              {b.imageUrl && (
                <SafeImg src={b.imageUrl} alt={b.title} className="w-full h-44 border-b border-[#E4DFD6]" />
              )}
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-[#78736B] font-medium">{b.placement}</span>
                    <StatusText label={b.status} tone={statusTone(b.status)} />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-[#1F1E1C]">{b.title}</h3>
                  <p className="mt-1 text-xs text-[#59554F]">{b.subtitle}</p>
                  <p className="mt-2 text-[11px] font-mono-num text-[#78736B]">
                    CTA: {b.ctaLabel} → {b.ctaPath}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[#E4DFD6]">
                  <span className="text-[11px] text-[#78736B]">Updated {formatDate(b.updatedAt)}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditBanner(b)}
                      className="p-1.5 text-[#59554F] hover:text-[#1F1E1C] cursor-pointer"
                      aria-label={`Edit ${b.title}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteBanner(b.id)}
                      className="p-1.5 text-[#78736B] hover:text-[#991B1B] cursor-pointer"
                      aria-label={`Delete ${b.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </Panel>
          ))}
        </div>
      ) : (
        <Panel className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                  <th className="py-3 px-6">Page / Slug</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">SEO Title</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-xs">
                {pages.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-6 whitespace-nowrap">
                      <p className="font-medium text-[#1F1E1C]">{p.title}</p>
                      <p className="text-[11px] font-mono-num text-[#78736B]">/{p.slug}</p>
                    </td>
                    <td className="py-3 px-4 text-[#59554F]">{p.section}</td>
                    <td className="py-3 px-4 text-[#59554F] max-w-xs truncate">{p.seoTitle}</td>
                    <td className="py-3 px-4 text-[#59554F] tabular-nums whitespace-nowrap">
                      {formatDate(p.updatedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText label={p.status} tone={statusTone(p.status)} />
                    </td>
                    <td className="py-3 px-6 text-right">
                      <Button variant="secondary" size="sm" onClick={() => setEditPage(p)}>
                        Edit SEO
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Modal
        open={Boolean(editBanner)}
        title={editBanner?.id ? 'Edit Banner' : 'Create Banner'}
        onClose={() => setEditBanner(null)}
      >
        {editBanner && (
          <form onSubmit={handleSaveBanner} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <SelectField
                label="Placement"
                value={editBanner.placement || 'Home Hero'}
                onChange={(e) =>
                  setEditBanner({ ...editBanner, placement: e.target.value as CmsBanner['placement'] })
                }
              >
                <option value="Home Hero">Home Hero</option>
                <option value="Office Hero">Office Hero</option>
                <option value="Editorial Split">Editorial Split</option>
                <option value="Announcement Bar">Announcement Bar</option>
              </SelectField>
              <SelectField
                label="Status"
                value={editBanner.status || 'Draft'}
                onChange={(e) =>
                  setEditBanner({ ...editBanner, status: e.target.value as CmsBanner['status'] })
                }
              >
                <option value="Published">Published</option>
                <option value="Draft">Draft</option>
              </SelectField>
            </div>
            <InputField
              label="Headline"
              required
              value={editBanner.title || ''}
              onChange={(e) => setEditBanner({ ...editBanner, title: e.target.value })}
            />
            <TextareaField
              label="Subtitle"
              rows={2}
              value={editBanner.subtitle || ''}
              onChange={(e) => setEditBanner({ ...editBanner, subtitle: e.target.value })}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="CTA Label"
                value={editBanner.ctaLabel || ''}
                onChange={(e) => setEditBanner({ ...editBanner, ctaLabel: e.target.value })}
              />
              <InputField
                label="CTA Route"
                value={editBanner.ctaPath || ''}
                onChange={(e) => setEditBanner({ ...editBanner, ctaPath: e.target.value })}
              />
            </div>
            <InputField
              label="Image URL"
              value={editBanner.imageUrl || ''}
              onChange={(e) => setEditBanner({ ...editBanner, imageUrl: e.target.value })}
            />
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
              <Button variant="secondary" onClick={() => setEditBanner(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Banner</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal
        open={Boolean(editPage)}
        title={editPage ? `Edit Page: ${editPage.title}` : ''}
        onClose={() => setEditPage(null)}
      >
        {editPage && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              upsertPage({ ...editPage, updatedAt: new Date().toISOString() });
              setEditPage(null);
            }}
            className="space-y-4"
          >
            <InputField
              label="SEO Title"
              value={editPage.seoTitle}
              onChange={(e) => setEditPage({ ...editPage, seoTitle: e.target.value })}
            />
            <TextareaField
              label="SEO Meta Description"
              rows={2}
              value={editPage.seoDescription}
              onChange={(e) => setEditPage({ ...editPage, seoDescription: e.target.value })}
            />
            <TextareaField
              label="Content Summary"
              rows={3}
              value={editPage.contentSummary}
              onChange={(e) => setEditPage({ ...editPage, contentSummary: e.target.value })}
            />
            <SelectField
              label="Publish Status"
              value={editPage.status}
              onChange={(e) => setEditPage({ ...editPage, status: e.target.value as CmsPage['status'] })}
            >
              <option value="Published">Published</option>
              <option value="Draft">Draft</option>
            </SelectField>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
              <Button variant="secondary" onClick={() => setEditPage(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Page</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
