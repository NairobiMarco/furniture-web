import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { RefundStatus } from '@/types/admin';
import { formatDate, formatINR } from '@/utils/format';
import {
  Button,
  InputField,
  Modal,
  PageHeader,
  Panel,
  SelectField,
  StatusText,
  statusTone,
  TextareaField,
} from '@/components/ui/Primitives';

export function RefundsPage() {
  const { refunds, orders, createRefund, updateRefundStatus } = useAdmin();
  const [creating, setCreating] = useState(false);
  const [orderId, setOrderId] = useState(orders[0]?.id || '');
  const [amount, setAmount] = useState(15000);
  const [reason, setReason] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = orders.find((o) => o.id === orderId);
    if (!order || !reason.trim()) return;
    createRefund({
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentId: order.razorpayPaymentId || 'pending_payment_id',
      customerName: order.customerName,
      amount: Number(amount) || 0,
      reason: reason.trim(),
      status: 'Requested',
      initiatedBy: 'Aarav Rao',
    });
    setCreating(false);
    setReason('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Refund Management"
        description="Approve return inspections, initiate Razorpay refunds, and track bank settlement references."
        actions={
          <Button size="sm" onClick={() => setCreating(true)}>
            <Plus className="w-3.5 h-3.5" />
            Initiate Refund
          </Button>
        }
      />

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">Refund / Order</th>
                <th className="py-3 px-4">Customer & Reason</th>
                <th className="py-3 px-4">Razorpay Ref</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Workflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {refunds.map((r) => (
                <tr key={r.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-6 whitespace-nowrap">
                    <p className="font-mono-num font-medium text-[#1F1E1C]">{r.refundNumber}</p>
                    <p className="text-[11px] text-[#78736B] font-mono-num">
                      {r.orderNumber} · {formatDate(r.requestedAt)}
                    </p>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <p className="text-[#1F1E1C]">{r.customerName}</p>
                    <p className="text-[11px] text-[#78736B] truncate">{r.reason}</p>
                  </td>
                  <td className="py-3 px-4 font-mono-num text-[#59554F] whitespace-nowrap">
                    {r.razorpayRefundId || 'Pending dispatch'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {formatINR(r.amount)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={r.status} tone={statusTone(r.status)} />
                  </td>
                  <td className="py-3 px-6 text-right whitespace-nowrap">
                    <select
                      aria-label={`Refund status for ${r.refundNumber}`}
                      value={r.status}
                      onChange={(e) => updateRefundStatus(r.id, e.target.value as RefundStatus)}
                      className="h-8 px-2 bg-white border border-[#D0C8BC] text-xs text-[#1F1E1C] focus:border-[#5C402C] focus:outline-none"
                    >
                      <option value="Requested">Requested</option>
                      <option value="Under Inspection">Under Inspection</option>
                      <option value="Approved">Approved</option>
                      <option value="Processed">Processed</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal open={creating} title="Initiate Refund Request" onClose={() => setCreating(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <SelectField label="Order" value={orderId} onChange={(e) => setOrderId(e.target.value)}>
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.orderNumber} — {o.customerName} ({formatINR(o.grandTotal)})
              </option>
            ))}
          </SelectField>
          <InputField
            label="Refund Amount (INR)"
            type="number"
            min={1}
            required
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
          />
          <TextareaField
            label="Reason / Inspection Summary"
            rows={3}
            required
            placeholder="Describe return inspection outcome or adjustment rationale…"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
          <div className="flex justify-end gap-2 pt-3 border-t border-[#E4DFD6]">
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button type="submit">Log Refund</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
