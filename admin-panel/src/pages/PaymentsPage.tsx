import { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { ADMIN_API_CONFIG } from '@/services/api';
import { exportToCsv, formatDateTime, formatINR } from '@/utils/format';
import { Button, PageHeader, Panel, SegmentedTabs, StatusText, statusTone } from '@/components/ui/Primitives';

export function PaymentsPage() {
  const { payments, verifyPaymentWebhook } = useAdmin();
  const [filter, setFilter] = useState<'all' | 'PAID' | 'PENDING' | 'REFUNDED'>('all');

  const filtered = payments.filter((p) => (filter === 'all' ? true : p.status === filter));
  const grossCaptured = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.amount, 0);
  const totalFees = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.fee + p.taxOnFee, 0);
  const netSettled = payments.filter((p) => p.status === 'PAID').reduce((s, p) => s + p.netSettlement, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Razorpay Payment Management"
        description="Reconcile gateway order IDs, cryptographic signature checks, webhook sync states, and INR settlements."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportToCsv(
                'aaranya-razorpay-payments.csv',
                filtered.map((p) => ({
                  Order_Number: p.orderNumber,
                  Razorpay_Order_ID: p.razorpayOrderId,
                  Razorpay_Payment_ID: p.razorpayPaymentId || '',
                  Method: p.method,
                  Amount_INR: p.amount,
                  Fee_And_GST_INR: p.fee + p.taxOnFee,
                  Net_Settlement_INR: p.netSettlement,
                  Status: p.status,
                  Signature_Verified: p.signatureVerified,
                }))
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            Export Ledger
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 border border-[#E4DFD6] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#E4DFD6]">
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Gross Captured</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#1F1E1C]">{formatINR(grossCaptured)}</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Gateway Fees + GST</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#1F1E1C]">{formatINR(totalFees)}</p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#78736B]">Net Settlement (INR)</p>
          <p className="mt-1.5 text-xl font-semibold font-mono-num text-[#166534]">{formatINR(netSettled)}</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <SegmentedTabs
          value={filter}
          onChange={setFilter}
          options={[
            { value: 'all', label: 'All Transactions', count: payments.length },
            { value: 'PAID', label: 'Paid', count: payments.filter((p) => p.status === 'PAID').length },
            { value: 'PENDING', label: 'Pending', count: payments.filter((p) => p.status === 'PENDING').length },
            { value: 'REFUNDED', label: 'Refunded', count: payments.filter((p) => p.status === 'REFUNDED').length },
          ]}
        />
        <p className="text-xs text-[#78736B]">
          Public key env:{' '}
          <span className="font-mono-num text-[#1F1E1C]">
            {ADMIN_API_CONFIG.razorpayKeyConfigured ? 'Configured' : 'Not set (.env)'}
          </span>
        </p>
      </div>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">Order / Gateway IDs</th>
                <th className="py-3 px-4">Customer / Method</th>
                <th className="py-3 px-4">Verification</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Net</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-6 whitespace-nowrap">
                    <p className="font-mono-num font-medium text-[#1F1E1C]">{p.orderNumber}</p>
                    <p className="text-[11px] font-mono-num text-[#78736B]">{p.razorpayOrderId}</p>
                    {p.razorpayPaymentId && (
                      <p className="text-[11px] font-mono-num text-[#78736B]">{p.razorpayPaymentId}</p>
                    )}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-[#1F1E1C]">{p.customerName}</p>
                    <p className="text-[11px] text-[#78736B]">
                      {p.method} · {formatDateTime(p.createdAt)}
                    </p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusText
                      label={p.signatureVerified ? 'Signature verified' : 'Unverified'}
                      tone={p.signatureVerified ? 'nominal' : 'warning'}
                    />
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {formatINR(p.amount)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#59554F] whitespace-nowrap">
                    {formatINR(p.netSettlement)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={p.status} tone={statusTone(p.status)} />
                  </td>
                  <td className="py-3 px-6 text-right whitespace-nowrap">
                    {!p.signatureVerified ? (
                      <Button variant="secondary" size="sm" onClick={() => verifyPaymentWebhook(p.id)}>
                        <RefreshCw className="w-3 h-3" />
                        Sync Webhook
                      </Button>
                    ) : (
                      <span className="text-[11px] text-[#78736B]">Reconciled</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}
