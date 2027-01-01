import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { SeoHead } from '@/src/components/ui/SeoHead';

interface PaymentResultPageProps {
  variant: 'success' | 'failed' | 'pending';
}

export function PaymentResultPage({ variant }: PaymentResultPageProps) {
  const [params] = useSearchParams();
  const orderNumber = params.get('order') || 'AA-2027-00000';
  const ref = params.get('ref') || 'Awaiting Razorpay reference';
  const orderId = params.get('id') || '';

  const content = {
    success: {
      icon: CheckCircle2,
      iconColor: 'text-[#4A5D4F]',
      title: 'Payment Verified & Order Confirmed',
      subtitle:
        'Your Razorpay payment signature has been verified by our server. Our Bengaluru atelier is preparing your timber schedule.',
      primaryCta: orderId ? `/my-orders/${orderId}` : '/my-orders',
      primaryLabel: 'View Order Details',
    },
    pending: {
      icon: Clock,
      iconColor: 'text-[#634633]',
      title: 'Awaiting Payment Verification',
      subtitle:
        'Your order has been registered safely. We never mark an order paid solely from browser callbacks—final confirmation completes once our Node.js backend verifies the Razorpay signature and webhook.',
      primaryCta: orderId ? `/my-orders/${orderId}` : '/my-orders',
      primaryLabel: 'Track Order Status',
    },
    failed: {
      icon: AlertCircle,
      iconColor: 'text-[#8E4A38]',
      title: 'Payment Could Not Be Completed',
      subtitle:
        'No amount was confirmed by Razorpay. If funds were debited by your bank, they are typically auto-refunded within 3–5 business days.',
      primaryCta: '/checkout',
      primaryLabel: 'Retry Checkout',
    },
  }[variant];

  const Icon = content.icon;

  return (
    <div className="max-w-2xl mx-auto px-6 py-20 sm:py-28 text-center">
      <SeoHead title={content.title} description={content.subtitle} />
      <Icon className={`w-12 h-12 mx-auto mb-6 ${content.iconColor}`} strokeWidth={1.3} />
      <h1 className="font-serif text-4xl sm:text-5xl text-[#252525]">{content.title}</h1>
      <p className="text-sm text-[#66615A] mt-4 leading-relaxed">{content.subtitle}</p>

      <div className="mt-8 bg-[#FBF9F6] border border-[#DDD5C9] p-6 text-left space-y-2.5 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <span className="text-[#66615A]">Order Number</span>
          <span className="font-medium text-[#252525]">{orderNumber}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#66615A]">Payment Reference</span>
          <span className="font-medium text-[#252525] truncate">{ref}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-[#66615A]">Verification Status</span>
          <span className="uppercase text-xs tracking-wide font-medium text-[#634633]">
            {variant === 'success' ? 'Server Verified' : variant === 'pending' ? 'Pending Webhook' : 'Failed'}
          </span>
        </div>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
        <Link
          to={content.primaryCta}
          className="px-7 py-3 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors"
        >
          {content.primaryLabel}
        </Link>
        <Link
          to="/products"
          className="px-7 py-3 border border-[#252525] text-[#252525] hover:bg-[#EAE3D8] text-xs font-medium tracking-wide transition-colors"
        >
          Continue Browsing
        </Link>
      </div>
    </div>
  );
}
