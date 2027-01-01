import React, { useState } from 'react';
import { Edit3, Plus, Trash2 } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { AdminCoupon, FurnitureDomain } from '@/types/admin';
import { formatINR } from '@/utils/format';
import {
  Button,
  InputField,
  Modal,
  PageHeader,
  Panel,
  SelectField,
  StatusText,
  statusTone,
} from '@/components/ui/Primitives';

const BLANK_COUPON: Partial<AdminCoupon> = {
  code: '',
  description: '',
  discountType: 'percent',
  value: 10,
  minOrderValue: 50000,
  maxDiscount: 25000,
  applicableDomain: 'all',
  usageCount: 0,
  usageLimit: 100,
  status: 'Active',
  startsAt: '2027-01-01',
  expiresAt: '2027-06-30',
};

export function CouponsPage() {
  const { coupons, upsertCoupon, deleteCoupon } = useAdmin();
  const [editing, setEditing] = useState<Partial<AdminCoupon> | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.code?.trim()) return;
    upsertCoupon({
      id: editing.id || `cpn_${Date.now()}`,
      code: editing.code.trim().toUpperCase(),
      description: editing.description || '',
      discountType: editing.discountType || 'percent',
      value: Number(editing.value) || 0,
      minOrderValue: Number(editing.minOrderValue) || 0,
      maxDiscount: editing.discountType === 'percent' ? Number(editing.maxDiscount) || undefined : undefined,
      applicableDomain: editing.applicableDomain || 'all',
      usageCount: editing.usageCount || 0,
      usageLimit: Number(editing.usageLimit) || 100,
      status: editing.status || 'Active',
      startsAt: editing.startsAt || '2027-01-01',
      expiresAt: editing.expiresAt || '2027-06-30',
    });
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Coupons & Discounts"
        description="Configure trade privileges, seasonal codes, minimum cart thresholds, and domain eligibility."
        actions={
          <Button size="sm" onClick={() => setEditing({ ...BLANK_COUPON })}>
            <Plus className="w-3.5 h-3.5" />
            New Coupon
          </Button>
        }
      />

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">Code</th>
                <th className="py-3 px-4">Benefit</th>
                <th className="py-3 px-4">Scope / Min Cart</th>
                <th className="py-3 px-4 text-right">Usage</th>
                <th className="py-3 px-4">Validity</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-6">
                    <p className="font-mono-num font-semibold text-[#1F1E1C]">{c.code}</p>
                    <p className="text-[11px] text-[#78736B] max-w-xs truncate">{c.description}</p>
                  </td>
                  <td className="py-3 px-4 font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {c.discountType === 'percent' ? `${c.value}% off` : `${formatINR(c.value)} flat`}
                    {c.maxDiscount ? ` (cap ${formatINR(c.maxDiscount)})` : ''}
                  </td>
                  <td className="py-3 px-4 text-[#59554F] whitespace-nowrap">
                    {c.applicableDomain === 'all' ? 'All Furniture' : c.applicableDomain === 'home' ? 'Home' : 'Office'} · Min {formatINR(c.minOrderValue)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {c.usageCount} / {c.usageLimit}
                  </td>
                  <td className="py-3 px-4 font-mono-num text-[#59554F] whitespace-nowrap">
                    {c.startsAt} → {c.expiresAt}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={c.status} tone={statusTone(c.status)} />
                  </td>
                  <td className="py-3 px-6 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setEditing(c)}
                      className="p-1.5 text-[#59554F] hover:text-[#1F1E1C] cursor-pointer"
                      aria-label={`Edit ${c.code}`}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCoupon(c.id)}
                      className="p-1.5 text-[#78736B] hover:text-[#991B1B] cursor-pointer"
                      aria-label={`Delete ${c.code}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={Boolean(editing)}
        title={editing?.id ? `Edit ${editing.code}` : 'Create Coupon'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Coupon Code"
                required
                placeholder="ATELIER12"
                value={editing.code || ''}
                onChange={(e) => setEditing({ ...editing, code: e.target.value })}
              />
              <SelectField
                label="Applicable Domain"
                value={editing.applicableDomain || 'all'}
                onChange={(e) =>
                  setEditing({ ...editing, applicableDomain: e.target.value as 'all' | FurnitureDomain })
                }
              >
                <option value="all">All Furniture</option>
                <option value="home">Home Only</option>
                <option value="office">Office Only</option>
              </SelectField>
              <SelectField
                label="Discount Type"
                value={editing.discountType || 'percent'}
                onChange={(e) =>
                  setEditing({ ...editing, discountType: e.target.value as 'percent' | 'flat' })
                }
              >
                <option value="percent">Percentage (%)</option>
                <option value="flat">Flat Amount (INR)</option>
              </SelectField>
              <InputField
                label="Value"
                type="number"
                min={1}
                required
                value={editing.value ?? 10}
                onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })}
              />
              <InputField
                label="Minimum Order Value (INR)"
                type="number"
                min={0}
                value={editing.minOrderValue ?? 0}
                onChange={(e) => setEditing({ ...editing, minOrderValue: Number(e.target.value) })}
              />
              <InputField
                label="Usage Limit"
                type="number"
                min={1}
                value={editing.usageLimit ?? 100}
                onChange={(e) => setEditing({ ...editing, usageLimit: Number(e.target.value) })}
              />
              <InputField
                label="Start Date"
                type="date"
                value={editing.startsAt || ''}
                onChange={(e) => setEditing({ ...editing, startsAt: e.target.value })}
              />
              <InputField
                label="Expiry Date"
                type="date"
                value={editing.expiresAt || ''}
                onChange={(e) => setEditing({ ...editing, expiresAt: e.target.value })}
              />
            </div>
            <InputField
              label="Description"
              value={editing.description || ''}
              onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            />
            <SelectField
              label="Status"
              value={editing.status || 'Active'}
              onChange={(e) => setEditing({ ...editing, status: e.target.value as AdminCoupon['status'] })}
            >
              <option value="Active">Active</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Disabled">Disabled</option>
              <option value="Expired">Expired</option>
            </SelectField>
            <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
              <Button variant="secondary" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button type="submit">Save Coupon</Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
