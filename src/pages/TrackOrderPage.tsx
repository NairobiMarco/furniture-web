import { Link, useParams } from 'react-router-dom';
import { Check, Truck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatDate } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';

export function TrackOrderPage() {
  const { orderId } = useParams();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId || o.orderNumber === orderId);

  if (!order) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <Truck className="w-8 h-8 mx-auto text-[#634633]/50 mb-4" />
        <h1 className="font-serif text-4xl">Shipment not found</h1>
        <p className="text-sm text-[#66615A] mt-2">Check your order history for valid tracking links.</p>
        <Link to="/my-orders" className="inline-block mt-6 px-6 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium">
          Go to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title={`Track ${order.orderNumber}`} description="Live production and white-glove freight tracking." />
      <Breadcrumbs items={[{ label: 'My Orders', to: '/my-orders' }, { label: `Track ${order.orderNumber}` }]} />

      <div className="pb-8 border-b border-[#DDD5C9]">
        <p className="text-xs text-[#66615A] tabular-nums">Tracking ID: {order.trackingNumber}</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-1">Order {order.orderNumber}</h1>
        <p className="text-sm text-[#634633] mt-2">
          Current Status: {order.status} · Est. Delivery {formatDate(order.estimatedDelivery)}
        </p>
      </div>

      <ol className="mt-10 space-y-6">
        {order.timeline.map((step, i) => (
          <li key={step.status} className="flex gap-5 relative">
            <div className="flex flex-col items-center">
              <span
                className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 ${
                  step.completed ? 'bg-[#634633] border-[#634633] text-[#F7F4EF]' : 'border-[#CFC8BD] bg-[#FBF9F6]'
                }`}
              >
                {step.completed ? <Check className="w-4 h-4" /> : <span className="text-xs tabular-nums">{i + 1}</span>}
              </span>
              {i < order.timeline.length - 1 && (
                <div className={`w-px flex-1 min-h-[28px] mt-1 ${step.completed ? 'bg-[#634633]' : 'bg-[#DDD5C9]'}`} />
              )}
            </div>
            <div className="pb-4">
              <p className={`text-base font-medium ${step.completed ? 'text-[#252525]' : 'text-[#8B847A]'}`}>
                {step.status}
              </p>
              <p className="text-xs text-[#66615A] mt-0.5">{step.note}</p>
              {step.timestamp && <p className="text-[11px] text-[#8B847A] mt-1">{formatDate(step.timestamp)}</p>}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
