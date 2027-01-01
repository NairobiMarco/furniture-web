import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatDate, formatINR } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function OrdersPage() {
  const { orders } = useStore();

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="My Orders" description="View your Aaranya Atelier order history, payment status, and live shipment tracking." />
      <Breadcrumbs items={[{ label: 'Account', to: '/account' }, { label: 'My Orders' }]} />

      <h1 className="font-serif text-4xl sm:text-6xl text-[#252525] pb-8 border-b border-[#DDD5C9]">
        My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="py-24 text-center bg-[#FBF9F6] border border-[#DDD5C9] mt-10 px-6">
          <Package className="w-8 h-8 mx-auto text-[#634633]/50 mb-4" strokeWidth={1.3} />
          <p className="font-serif text-3xl text-[#252525]">No orders placed yet</p>
          <p className="text-sm text-[#66615A] mt-2 max-w-sm mx-auto">
            Once you place a furniture commission, your live production timeline and white-glove tracking appear here.
          </p>
          <Link to="/products" className="inline-block mt-6 px-7 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[#DDD5C9] mt-4">
          {orders.map((order) => (
            <div key={order.id} className="py-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex gap-5 items-center">
                <div className="w-24 aspect-[4/3] bg-[#EAE3D8] shrink-0 overflow-hidden">
                  <SmartImage src={order.items[0]?.image || ''} alt={order.orderNumber} />
                </div>
                <div>
                  <p className="text-xs text-[#66615A] tabular-nums">
                    {order.orderNumber} · {formatDate(order.createdAt)}
                  </p>
                  <p className="font-serif text-2xl text-[#252525] mt-0.5">
                    {order.items[0]?.name}
                    {order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}
                  </p>
                  <p className="text-xs text-[#634633] mt-1">
                    {order.status} · Payment: {order.payment.status}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 md:text-right">
                <span className="text-lg font-medium tabular-nums mr-2">{formatINR(order.grandTotal)}</span>
                <Link
                  to={`/track-order/${order.id}`}
                  className="px-4 py-2 border border-[#D8CFC1] hover:border-[#634633] text-xs font-medium"
                >
                  Track Order
                </Link>
                <Link
                  to={`/my-orders/${order.id}`}
                  className="px-5 py-2 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] text-xs font-medium"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
