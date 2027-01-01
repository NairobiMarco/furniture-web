import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Printer } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { api } from '@/src/services/api';
import { formatDate, formatINR } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function OrderDetailPage() {
  const { orderId } = useParams();
  const { orders, cancelOrderRecord, addReturnRequest } = useStore();
  const order = orders.find((o) => o.id === orderId || o.orderNumber === orderId);
  const [returnReason, setReturnReason] = useState('');
  const [showReturnForm, setShowReturnForm] = useState(false);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-4xl">Order not found</h1>
        <Link to="/my-orders" className="inline-block mt-6 px-6 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium">
          Back to My Orders
        </Link>
      </div>
    );
  }

  const canCancel = order.status === 'Order Placed' || order.status === 'Payment Confirmed';

  const handleCancel = async () => {
    await api.cancelOrder(order, 'Customer requested cancellation within eligible window.');
    cancelOrderRecord(order.id);
  };

  const handleReturn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnReason.trim()) return;
    const req = await api.createReturnRequest({ orderNumber: order.orderNumber, reason: returnReason.trim() });
    addReturnRequest(req);
    setReturnReason('');
    setShowReturnForm(false);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title={`Order ${order.orderNumber}`} description="Order summary, tax invoice, shipment tracking timeline, and support actions." />
      <Breadcrumbs items={[{ label: 'My Orders', to: '/my-orders' }, { label: order.orderNumber }]} />

      <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-[#DDD5C9]">
        <div>
          <p className="text-xs text-[#66615A] tabular-nums">
            Placed on {formatDate(order.createdAt)} · Tracking {order.trackingNumber}
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-1">{order.orderNumber}</h1>
        </div>
        <div className="flex items-center gap-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-[#252525] text-xs font-medium hover:bg-[#EAE3D8] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Download Invoice
          </button>
          <Link
            to={`/track-order/${order.id}`}
            className="px-5 py-2.5 bg-[#634633] text-[#F7F4EF] text-xs font-medium"
          >
            Track Shipment
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-10">
        <div className="lg:col-span-8 space-y-10">
          {/* Ordered Pieces */}
          <div className="divide-y divide-[#DDD5C9]">
            {order.items.map((item) => (
              <div key={item.id} className="py-5 flex gap-5">
                <div className="w-28 aspect-[4/3] bg-[#EAE3D8] shrink-0 overflow-hidden">
                  <SmartImage src={item.image} alt={item.name} />
                </div>
                <div className="flex-1 flex justify-between gap-4">
                  <div>
                    <Link to={`/product/${item.slug}`} className="font-serif text-2xl hover:text-[#634633]">
                      {item.name}
                    </Link>
                    <p className="text-xs text-[#66615A] mt-1">
                      {item.selectedColor.name} · {item.selectedMaterial.name} · {item.selectedSize.label}
                    </p>
                    <p className="text-xs text-[#777777] mt-1 tabular-nums">Quantity: {item.quantity}</p>
                  </div>
                  <span className="text-base font-medium tabular-nums">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* 7-Step Order Timeline */}
          <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8">
            <h2 className="font-serif text-3xl mb-6">Order Timeline</h2>
            <ol className="space-y-5">
              {order.timeline.map((step, i) => (
                <li key={`${step.status}-${i}`} className="flex gap-4">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 mt-0.5 ${
                      step.completed
                        ? 'bg-[#634633] border-[#634633] text-[#F7F4EF]'
                        : 'border-[#CFC8BD] bg-[#F7F4EF]'
                    }`}
                  >
                    {step.completed && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <div>
                    <p className={`text-sm ${step.completed ? 'font-medium text-[#252525]' : 'text-[#777777]'}`}>
                      {step.status}
                    </p>
                    <p className="text-xs text-[#66615A] mt-0.5">{step.note}</p>
                    {step.timestamp && (
                      <p className="text-[11px] text-[#8B847A] mt-0.5">{formatDate(step.timestamp)}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Side Details */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 space-y-3 text-sm tabular-nums">
            <h3 className="font-serif text-2xl pb-2 border-b border-[#E6DFD4]">Payment Summary</h3>
            <div className="flex justify-between">
              <span className="text-[#66615A]">Subtotal</span>
              <span>{formatINR(order.subtotal)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#4A5D4F]">
                <span>Discount</span>
                <span>−{formatINR(order.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#66615A]">Shipping</span>
              <span>{order.shippingCharge === 0 ? 'Complimentary' : formatINR(order.shippingCharge)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#66615A]">GST</span>
              <span>{formatINR(order.taxAmount)}</span>
            </div>
            <div className="pt-3 border-t border-[#DDD5C9] flex justify-between font-medium text-lg">
              <span>Total</span>
              <span>{formatINR(order.grandTotal)}</span>
            </div>
            <p className="text-xs text-[#66615A] pt-2">
              Method: {order.payment.method} · Status: {order.payment.status}
            </p>
            <p className="text-[11px] text-[#8B847A] truncate">Ref: {order.payment.razorpayOrderId}</p>
          </div>

          <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 text-sm space-y-1.5">
            <h3 className="font-serif text-2xl mb-2">Delivery Address</h3>
            <p className="font-medium">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-[#66615A]">{order.shippingAddress.mobile}</p>
            <p className="text-xs text-[#4E4840] leading-relaxed">
              {order.shippingAddress.houseNumber}, {order.shippingAddress.street}, {order.shippingAddress.area},{' '}
              {order.shippingAddress.city}, {order.shippingAddress.state} – {order.shippingAddress.pinCode}
            </p>
          </div>

          <div className="space-y-2.5 no-print">
            {canCancel && (
              <button
                type="button"
                onClick={handleCancel}
                className="w-full py-2.5 border border-[#8E4A38] text-[#8E4A38] text-xs font-medium hover:bg-[#8E4A38] hover:text-white transition-colors cursor-pointer"
              >
                Cancel Order
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowReturnForm((v) => !v)}
              className="w-full py-2.5 border border-[#D8CFC1] text-xs font-medium hover:border-[#634633] cursor-pointer"
            >
              Request Return / Refund
            </button>
            {showReturnForm && (
              <form onSubmit={handleReturn} className="p-4 border border-[#DDD5C9] bg-[#FBF9F6] space-y-3">
                <textarea
                  required
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  rows={3}
                  placeholder="Describe the issue or reason for return..."
                  className="w-full bg-[#F7F4EF] border border-[#D8CFC1] p-2.5 text-xs focus:border-[#634633] focus:outline-none"
                />
                <button type="submit" className="w-full py-2 bg-[#252525] text-[#F7F4EF] text-xs cursor-pointer">
                  Submit Request
                </button>
              </form>
            )}
            <Link to="/contact-us" className="block w-full py-2.5 text-center border border-[#D8CFC1] text-xs font-medium hover:border-[#634633]">
              Contact Concierge Support
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
