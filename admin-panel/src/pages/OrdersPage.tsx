import { useMemo, useState } from 'react';
import { Download, Eye, Search } from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';
import { AdminOrder, OrderStatus } from '@/types/admin';
import { exportToCsv, formatDate, formatINR } from '@/utils/format';
import {
  Button,
  Modal,
  PageHeader,
  Panel,
  SafeImg,
  SegmentedTabs,
  SelectField,
  StatusText,
  statusTone,
} from '@/components/ui/Primitives';

const ORDER_STATUSES: OrderStatus[] = [
  'Order Placed',
  'Payment Confirmed',
  'Processing',
  'Ready for Dispatch',
  'Shipped',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
  'Return Requested',
];

export function OrdersPage() {
  const { orders, updateOrderStatus } = useAdmin();
  const [tab, setTab] = useState<'all' | 'active' | 'delivered' | 'exceptions'>('all');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<AdminOrder | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (tab === 'active' && ['Delivered', 'Cancelled', 'Return Requested'].includes(o.status)) return false;
      if (tab === 'delivered' && o.status !== 'Delivered') return false;
      if (tab === 'exceptions' && !['Cancelled', 'Return Requested'].includes(o.status)) return false;
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.razorpayOrderId.toLowerCase().includes(q)
      );
    });
  }, [orders, tab, query]);

  const activeOrder = selected ? orders.find((o) => o.id === selected.id) || selected : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders Management"
        description="Review customer purchases, update fulfillment stages, inspect GST totals, and monitor Razorpay references."
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              exportToCsv(
                'aaranya-orders.csv',
                filtered.map((o) => ({
                  Order_Number: o.orderNumber,
                  Customer: o.customerName,
                  City: o.city,
                  Status: o.status,
                  Payment_Status: o.paymentStatus,
                  Grand_Total_INR: o.grandTotal,
                  Razorpay_Order_ID: o.razorpayOrderId,
                  Date: o.createdAt,
                }))
              )
            }
          >
            <Download className="w-3.5 h-3.5" />
            Export Orders CSV
          </Button>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <SegmentedTabs
          value={tab}
          onChange={setTab}
          options={[
            { value: 'all', label: 'All Orders', count: orders.length },
            {
              value: 'active',
              label: 'In Progress',
              count: orders.filter((o) => !['Delivered', 'Cancelled', 'Return Requested'].includes(o.status)).length,
            },
            { value: 'delivered', label: 'Delivered', count: orders.filter((o) => o.status === 'Delivered').length },
            {
              value: 'exceptions',
              label: 'Returns / Cancelled',
              count: orders.filter((o) => ['Cancelled', 'Return Requested'].includes(o.status)).length,
            },
          ]}
        />
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#78736B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID, customer, city…"
            className="w-full h-9 pl-9 pr-3 bg-white border border-[#D0C8BC] text-xs text-[#1F1E1C] focus:border-[#5C402C] focus:outline-none"
          />
        </div>
      </div>

      <Panel className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E4DFD6] bg-[#FAF9F6] text-[11px] font-medium text-[#78736B]">
                <th className="py-3 px-6">Order</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Fulfillment</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE6] text-xs">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF9F6]">
                  <td className="py-3 px-6 whitespace-nowrap">
                    <p className="font-mono-num font-medium text-[#1F1E1C]">{order.orderNumber}</p>
                    <p className="text-[11px] text-[#78736B] tabular-nums">{formatDate(order.createdAt)}</p>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <p className="text-[#1F1E1C]">{order.customerName}</p>
                    <p className="text-[11px] text-[#78736B]">
                      {order.city}, {order.state}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-[#59554F] tabular-nums whitespace-nowrap">
                    {order.items.reduce((sum, item) => sum + item.quantity, 0)} unit
                    {order.items.reduce((sum, item) => sum + item.quantity, 0) === 1 ? '' : 's'}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={order.paymentStatus} tone={statusTone(order.paymentStatus)} />
                  </td>
                  <td className="py-3 px-4">
                    <StatusText label={order.status} tone={statusTone(order.status)} />
                  </td>
                  <td className="py-3 px-4 text-right font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {formatINR(order.grandTotal)}
                  </td>
                  <td className="py-3 px-6 text-right">
                    <Button variant="secondary" size="sm" onClick={() => setSelected(order)}>
                      <Eye className="w-3.5 h-3.5" />
                      Inspect
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Modal
        open={Boolean(activeOrder)}
        title={activeOrder ? `Order ${activeOrder.orderNumber}` : ''}
        subtitle={activeOrder ? `${activeOrder.customerName} · ${activeOrder.customerPhone}` : ''}
        onClose={() => setSelected(null)}
        wide
      >
        {activeOrder && (
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-5 border-b border-[#E4DFD6]">
              <div>
                <p className="text-[#78736B] mb-1">Shipping Destination</p>
                <p className="text-[#1F1E1C]">{activeOrder.shippingAddress}</p>
                <p className="text-[#59554F] mt-1 font-mono-num">
                  {activeOrder.carrier} · {activeOrder.trackingNumber}
                </p>
              </div>
              <SelectField
                label="Fulfillment Status"
                value={activeOrder.status}
                onChange={(e) => updateOrderStatus(activeOrder.id, e.target.value as OrderStatus)}
              >
                {ORDER_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </SelectField>
            </div>

            <div className="divide-y divide-[#EFECE6] border border-[#E4DFD6]">
              {activeOrder.items.map((item) => (
                <div key={`${item.productId}-${item.variantLabel}`} className="p-3 flex items-center gap-3">
                  <SafeImg src={item.image} alt={item.name} className="w-12 h-12 shrink-0 border border-[#E4DFD6]" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[#1F1E1C] truncate">{item.name}</p>
                    <p className="text-[11px] text-[#78736B]">
                      {item.sku} · {item.variantLabel} · Qty {item.quantity}
                    </p>
                  </div>
                  <p className="font-mono-num text-[#1F1E1C] whitespace-nowrap">
                    {formatINR(item.unitPrice * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5 text-[#59554F]">
                <p className="text-[#78736B] font-medium mb-2">Razorpay Reference</p>
                <p className="font-mono-num">Order: {activeOrder.razorpayOrderId}</p>
                <p className="font-mono-num">Payment: {activeOrder.razorpayPaymentId || 'Awaiting capture'}</p>
                <p>
                  Status: <StatusText label={activeOrder.paymentStatus} tone={statusTone(activeOrder.paymentStatus)} />
                </p>
                {activeOrder.notes && (
                  <p className="pt-2 text-[#1F1E1C]">Note: {activeOrder.notes}</p>
                )}
              </div>
              <div className="space-y-1.5 border border-[#E4DFD6] p-4 bg-[#FAF9F6]">
                <div className="flex justify-between">
                  <span className="text-[#59554F]">Subtotal</span>
                  <span className="font-mono-num">{formatINR(activeOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#59554F]">Discount {activeOrder.couponCode ? `(${activeOrder.couponCode})` : ''}</span>
                  <span className="font-mono-num text-[#166534]">-{formatINR(activeOrder.discountAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#59554F]">GST (18%)</span>
                  <span className="font-mono-num">{formatINR(activeOrder.taxAmount)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#D0C8BC] font-semibold text-[#1F1E1C]">
                  <span>Grand Total</span>
                  <span className="font-mono-num">{formatINR(activeOrder.grandTotal)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
