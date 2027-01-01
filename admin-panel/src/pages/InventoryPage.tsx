import React, { useState } from 'react';
import { Download, Plus } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { InventoryMovement } from '@/types/admin';
import { exportToCsv, formatDateTime } from '@/utils/format';
import {
  Button,
  InputField,
  Modal,
  PageHeader,
  Panel,
  SegmentedTabs,
  SelectField,
  StatusText,
} from '@/components/ui/Primitives';

export function InventoryPage() {
  const { products, movements, adjustStock } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'low' | 'out'>('all');
  const [adjustingId, setAdjustingId] = useState<string | null>(null);
  const [delta, setDelta] = useState(5);
  const [moveType, setMoveType] = useState<InventoryMovement['type']>('Restock');
  const [reference, setReference] = useState('');

  const filtered = products.filter((p) => {
    if (filter === 'low') return p.stockCount > 0 && p.stockCount <= p.reorderLevel;
    if (filter === 'out') return p.stockCount === 0;
    return true;
  });

  const targetProduct = products.find((p) => p.id === adjustingId);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProduct) return;
    const signedDelta = moveType === 'Order Reserved' || moveType === 'Order Fulfilled' ? -Math.abs(delta) : delta;
    adjustStock(targetProduct.id, signedDelta, moveType, reference || 'PO-MANUAL');
    setAdjustingId(null);
    setReference('');
    setDelta(5);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Management"
        description="Track atelier & regional hub stock counts, reorder thresholds, reserved quantities, and movement logs."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportToCsv(
                'aaranya-inventory.csv',
                products.map((p) => ({
                  SKU: p.sku,
                  Product: p.name,
                  Warehouse: p.warehouseLocation,
                  On_Hand: p.stockCount,
                  Reserved: p.reservedCount,
                  Reorder_Level: p.reorderLevel,
                }))
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            Export Stock CSV
          </Button>
        }
      />

      <SegmentedTabs
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'all', label: 'All SKUs', count: products.length },
          {
            value: 'low',
            label: 'Low Stock',
            count: products.filter((p) => p.stockCount > 0 && p.stockCount <= p.reorderLevel).length,
          },
          { value: 'out', label: 'Out of Stock', count: products.filter((p) => p.stockCount === 0).length },
        ]}
      />

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">SKU / Product</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4 text-right">On Hand</th>
                <th className="py-3 px-4 text-right">Reserved</th>
                <th className="py-3 px-4 text-right">Reorder At</th>
                <th className="py-3 px-4">Health</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {filtered.map((p) => {
                const health =
                  p.stockCount === 0
                    ? { label: 'Out of stock', tone: 'danger' as const }
                    : p.stockCount <= p.reorderLevel
                    ? { label: 'Low stock', tone: 'warning' as const }
                    : { label: 'Healthy', tone: 'nominal' as const };
                return (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3 px-6">
                      <p className="font-medium text-[#1F1E1C]">{p.name}</p>
                      <p className="text-[11px] font-mono-num text-[#78736B]">{p.sku}</p>
                    </td>
                    <td className="py-3 px-4 text-[#59554F] whitespace-nowrap">{p.warehouseLocation}</td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C]">{p.stockCount}</td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#59554F]">{p.reservedCount}</td>
                    <td className="py-3 px-4 text-right font-mono-num text-[#78736B]">{p.reorderLevel}</td>
                    <td className="py-3 px-4">
                      <StatusText label={health.label} tone={health.tone} />
                    </td>
                    <td className="py-3 px-6 text-right">
                      <Button variant="secondary" size="sm" onClick={() => setAdjustingId(p.id)}>
                        <Plus className="w-3 h-3" />
                        Adjust
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel className="overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E4DFD6]">
          <h2 className="text-sm font-semibold text-[#1F1E1C]">Recent Stock Movements</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-2.5 px-6">Date</th>
                <th className="py-2.5 px-4">Product</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4 text-right">Delta</th>
                <th className="py-2.5 px-4 text-right">Result</th>
                <th className="py-2.5 px-6">Reference / Actor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="py-2.5 px-6 text-[#59554F] font-mono-num whitespace-nowrap">
                    {formatDateTime(m.createdAt)}
                  </td>
                  <td className="py-2.5 px-4 text-[#1F1E1C] whitespace-nowrap">
                    {m.productName} <span className="text-[#78736B] font-mono-num">({m.sku})</span>
                  </td>
                  <td className="py-2.5 px-4 text-[#59554F] whitespace-nowrap">{m.type}</td>
                  <td
                    className={`py-2.5 px-4 text-right font-mono-num whitespace-nowrap ${
                      m.delta >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
                    }`}
                  >
                    {m.delta >= 0 ? `+${m.delta}` : m.delta}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono-num text-[#1F1E1C]">{m.resultingStock}</td>
                  <td className="py-2.5 px-6 text-[#59554F] whitespace-nowrap">
                    <span className="font-mono-num">{m.reference}</span> · {m.actor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={Boolean(targetProduct)}
        title="Adjust Stock Level"
        subtitle={targetProduct ? `${targetProduct.name} (${targetProduct.sku}) — Current: ${targetProduct.stockCount}` : ''}
        onClose={() => setAdjustingId(null)}
      >
        <form onSubmit={handleAdjust} className="space-y-4">
          <SelectField
            label="Movement Type"
            value={moveType}
            onChange={(e) => setMoveType(e.target.value as InventoryMovement['type'])}
          >
            <option value="Restock">Restock (Incoming)</option>
            <option value="Return Restock">Return Restock</option>
            <option value="Manual Adjustment">Manual Adjustment (+/-)</option>
            <option value="Order Reserved">Order Reserved (Outgoing)</option>
            <option value="Order Fulfilled">Order Fulfilled (Outgoing)</option>
          </SelectField>
          <InputField
            label="Quantity Delta"
            type="number"
            required
            value={delta}
            onChange={(e) => setDelta(Number(e.target.value))}
          />
          <InputField
            label="Reference (PO / Order / Audit ID)"
            placeholder="PO-BLR-2310"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
            <Button variant="secondary" onClick={() => setAdjustingId(null)}>
              Cancel
            </Button>
            <Button type="submit">Apply Adjustment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
