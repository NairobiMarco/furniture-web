import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Lock, ShieldCheck } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { api } from '@/src/services/api';
import { formatINR, normalizeIndianMobile, validateIndianMobile } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { Order } from '@/src/types';

const customerSchema = z.object({
  fullName: z.string().min(2, 'Please enter your full name'),
  mobile: z.string().refine(validateIndianMobile, 'Enter a valid 10-digit Indian mobile number'),
});

const addressSchema = z.object({
  fullName: z.string().min(2, 'Recipient name required'),
  mobile: z.string().refine(validateIndianMobile, 'Valid 10-digit mobile required'),
  pinCode: z.string().regex(/^[1-9]\d{5}$/, 'Valid 6-digit Indian PIN code required'),
  houseNumber: z.string().min(1, 'Flat / House number required'),
  street: z.string().min(2, 'Street name required'),
  area: z.string().min(2, 'Area / Locality required'),
  city: z.string().min(2, 'City required'),
  state: z.string().min(2, 'State required'),
  landmark: z.string().optional(),
  addressType: z.enum(['Home', 'Studio / Office', 'Other']),
});

type CustomerForm = z.infer<typeof customerSchema>;
type AddressForm = z.infer<typeof addressSchema>;

const PAYMENT_METHODS = ['UPI', 'Credit Card', 'Debit Card', 'Net Banking'] as const;

export function CheckoutPage() {
  const navigate = useNavigate();
  const {
    cart,
    customer,
    addresses,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartGrandTotal,
    appliedCoupon,
    addAddress,
    createOrderRecord,
    clearCart,
    showToast,
  } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [customerInfo, setCustomerInfo] = useState<CustomerForm>({
    fullName: customer?.name || '',
    mobile: customer?.phone ? normalizeIndianMobile(customer.phone) : '',
  });
  const [shippingInfo, setShippingInfo] = useState<AddressForm | null>(
    addresses[0]
      ? {
          fullName: addresses[0].fullName,
          mobile: normalizeIndianMobile(addresses[0].mobile),
          pinCode: addresses[0].pinCode,
          houseNumber: addresses[0].houseNumber,
          street: addresses[0].street,
          area: addresses[0].area,
          city: addresses[0].city,
          state: addresses[0].state,
          landmark: addresses[0].landmark || '',
          addressType: addresses[0].addressType,
        }
      : null
  );
  const [paymentMethod, setPaymentMethod] = useState<(typeof PAYMENT_METHODS)[number]>('UPI');
  const [processing, setProcessing] = useState(false);

  const customerForm = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: customerInfo,
  });

  const addressForm = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: shippingInfo || {
      fullName: customerInfo.fullName,
      mobile: customerInfo.mobile,
      pinCode: '',
      houseNumber: '',
      street: '',
      area: '',
      city: '',
      state: '',
      landmark: '',
      addressType: 'Home',
    },
  });

  if (cart.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <h1 className="font-serif text-4xl text-[#252525]">No items ready for checkout</h1>
        <p className="text-sm text-[#66615A] mt-3">Add furniture to your bag before proceeding to checkout.</p>
        <Link to="/products" className="inline-block mt-6 px-7 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium">
          Explore Collection
        </Link>
      </div>
    );
  }

  const onStep1 = (data: CustomerForm) => {
    setCustomerInfo(data);
    addressForm.setValue('fullName', addressForm.getValues('fullName') || data.fullName);
    addressForm.setValue('mobile', addressForm.getValues('mobile') || data.mobile);
    setStep(2);
  };

  const onStep2 = (data: AddressForm) => {
    setShippingInfo(data);
    setStep(3);
  };

  const handlePlaceOrder = async () => {
    if (!shippingInfo) return;
    setProcessing(true);
    try {
      const savedAddress = addAddress({ ...shippingInfo, isDefault: addresses.length === 0 });
      const created = await api.createRazorpayOrder({
        items: cart,
        shippingAddress: savedAddress,
        customerName: customerInfo.fullName,
        customerPhone: `+91${customerInfo.mobile}`,
        couponCode: appliedCoupon?.code,
        totals: {
          subtotal: cartSubtotal,
          discountAmount: cartDiscount,
          shippingCharge: cartShipping,
          taxAmount: cartTax,
          grandTotal: cartGrandTotal,
        },
      });

      // Security requirement: NEVER mark an order PAID solely from frontend response.
      // Order starts in PENDING status until backend verifies Razorpay HMAC signature & webhook.
      const estDate = new Date();
      estDate.setDate(estDate.getDate() + 24);

      const newOrder: Order = {
        id: created.orderId,
        orderNumber: created.orderNumber,
        customerId: customer?.id || `guest_${customerInfo.mobile}`,
        customerName: customerInfo.fullName,
        customerPhone: `+91 ${customerInfo.mobile}`,
        items: cart,
        shippingAddress: savedAddress,
        subtotal: cartSubtotal,
        discountAmount: cartDiscount,
        couponCode: appliedCoupon?.code,
        shippingCharge: cartShipping,
        taxAmount: cartTax,
        grandTotal: cartGrandTotal,
        payment: {
          method: paymentMethod,
          razorpayOrderId: created.razorpayOrderId,
          razorpaySignatureVerified: false,
          status: 'PENDING',
        },
        status: 'Order Placed',
        timeline: [
          {
            status: 'Order Placed',
            timestamp: new Date().toISOString(),
            note: 'Order registered and Razorpay payment session initialized.',
            completed: true,
          },
          {
            status: 'Payment Confirmed',
            timestamp: '',
            note: 'Awaiting server-side Razorpay signature verification & webhook.',
            completed: false,
          },
          {
            status: 'Processing',
            timestamp: '',
            note: 'Timber selection & joinery scheduling in Bengaluru atelier.',
            completed: false,
          },
          {
            status: 'Ready for Dispatch',
            timestamp: '',
            note: 'Quality inspection and shock-isolated crating.',
            completed: false,
          },
          {
            status: 'Shipped',
            timestamp: '',
            note: 'Handed over to insured white-glove freight partner.',
            completed: false,
          },
          {
            status: 'Out for Delivery',
            timestamp: '',
            note: 'Carpenter installation team assigned.',
            completed: false,
          },
          {
            status: 'Delivered',
            timestamp: '',
            note: 'Placed, leveled, and signed off in your residence.',
            completed: false,
          },
        ],
        estimatedDelivery: estDate.toISOString(),
        trackingNumber: `AAR-${Math.floor(100000 + Math.random() * 899999)}`,
        createdAt: new Date().toISOString(),
      };

      createOrderRecord(newOrder);
      clearCart();
      navigate(
        `/payment/pending?order=${encodeURIComponent(created.orderNumber)}&ref=${encodeURIComponent(
          created.razorpayOrderId
        )}&id=${encodeURIComponent(created.orderId)}`
      );
    } catch {
      showToast('Could not initialize payment', 'Please retry in a moment.', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="Checkout" description="Complete your Aaranya Atelier order with secure multi-step checkout and Razorpay." />
      <Breadcrumbs items={[{ label: 'Bag', to: '/cart' }, { label: 'Checkout' }]} />

      <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mb-8">Checkout</h1>

      {/* Progress Stepper */}
      <div className="grid grid-cols-4 gap-2 mb-10 border-b border-[#DDD5C9] pb-6 text-xs">
        {[
          [1, 'Customer'],
          [2, 'Address'],
          [3, 'Summary'],
          [4, 'Payment'],
        ].map(([num, label]) => {
          const n = num as number;
          const active = step === n;
          const done = step > n;
          return (
            <button
              key={label}
              type="button"
              disabled={n > step}
              onClick={() => n <= step && setStep(n as 1 | 2 | 3 | 4)}
              className={`flex items-center gap-2 text-left transition-colors ${
                active ? 'text-[#252525] font-medium' : done ? 'text-[#634633] cursor-pointer' : 'text-[#9A9389]'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center border text-[11px] tabular-nums shrink-0 ${
                  done
                    ? 'bg-[#634633] border-[#634633] text-[#F7F4EF]'
                    : active
                    ? 'border-[#252525] text-[#252525]'
                    : 'border-[#CFC8BD]'
                }`}
              >
                {done ? <Check className="w-3 h-3" /> : n}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-8">
          {/* Step 1 */}
          {step === 1 && (
            <form onSubmit={customerForm.handleSubmit(onStep1)} className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-3xl">1. Customer Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Full Name</label>
                  <input
                    {...customerForm.register('fullName')}
                    className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-3 text-sm focus:border-[#634633] focus:outline-none"
                    placeholder="e.g. Ananya Deshmukh"
                  />
                  {customerForm.formState.errors.fullName && (
                    <p className="text-xs text-[#8E4A38] mt-1">{customerForm.formState.errors.fullName.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Indian Mobile Number</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 bg-[#EAE3D8] border border-r-0 border-[#D8CFC1] text-xs">+91</span>
                    <input
                      {...customerForm.register('mobile')}
                      maxLength={10}
                      className="flex-1 bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-3 text-sm tabular-nums focus:border-[#634633] focus:outline-none"
                      placeholder="9876543210"
                    />
                  </div>
                  {customerForm.formState.errors.mobile && (
                    <p className="text-xs text-[#8E4A38] mt-1">{customerForm.formState.errors.mobile.message}</p>
                  )}
                </div>
              </div>
              <button
                type="submit"
                className="px-8 py-3.5 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide cursor-pointer"
              >
                Continue to Delivery Address
              </button>
            </form>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <form onSubmit={addressForm.handleSubmit(onStep2)} className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-3xl">2. Delivery Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {[
                  { name: 'fullName', label: 'Recipient Full Name', placeholder: 'Full name' },
                  { name: 'mobile', label: 'Contact Mobile (10 digits)', placeholder: '9876543210' },
                  { name: 'pinCode', label: 'PIN Code', placeholder: '560038' },
                  { name: 'houseNumber', label: 'House / Flat Number', placeholder: 'Apt 14B, Tower 2' },
                  { name: 'street', label: 'Street / Building', placeholder: '100 Feet Road' },
                  { name: 'area', label: 'Area / Locality', placeholder: 'Indiranagar' },
                  { name: 'city', label: 'City', placeholder: 'Bengaluru' },
                  { name: 'state', label: 'State', placeholder: 'Karnataka' },
                  { name: 'landmark', label: 'Landmark (Optional)', placeholder: 'Near Metro Station' },
                ].map((field) => (
                  <div key={field.name}>
                    <label className="block text-xs text-[#66615A] mb-1.5">{field.label}</label>
                    <input
                      {...addressForm.register(field.name as keyof AddressForm)}
                      placeholder={field.placeholder}
                      className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-2.5 text-sm focus:border-[#634633] focus:outline-none"
                    />
                    {addressForm.formState.errors[field.name as keyof AddressForm] && (
                      <p className="text-xs text-[#8E4A38] mt-1">
                        {addressForm.formState.errors[field.name as keyof AddressForm]?.message}
                      </p>
                    )}
                  </div>
                ))}
                <div>
                  <label className="block text-xs text-[#66615A] mb-1.5">Address Type</label>
                  <select
                    {...addressForm.register('addressType')}
                    className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-2.5 text-sm focus:border-[#634633] focus:outline-none"
                  >
                    <option value="Home">Home</option>
                    <option value="Studio / Office">Studio / Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3 border border-[#D8CFC1] text-xs font-medium cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide cursor-pointer"
                >
                  Review Order Summary
                </button>
              </div>
            </form>
          )}

          {/* Step 3 */}
          {step === 3 && shippingInfo && (
            <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8 space-y-6">
              <h2 className="font-serif text-3xl">3. Order Summary</h2>
              <div className="border-b border-[#E6DFD4] pb-4 text-sm">
                <p className="text-xs text-[#66615A] mb-1">Delivering To</p>
                <p className="font-medium">{shippingInfo.fullName} · +91 {shippingInfo.mobile}</p>
                <p className="text-[#4E4840]">
                  {shippingInfo.houseNumber}, {shippingInfo.street}, {shippingInfo.area}, {shippingInfo.city},{' '}
                  {shippingInfo.state} – {shippingInfo.pinCode}
                </p>
              </div>
              <div className="divide-y divide-[#E6DFD4]">
                {cart.map((item) => (
                  <div key={item.id} className="py-4 flex justify-between gap-4 text-sm">
                    <div>
                      <p className="font-medium">{item.name} × {item.quantity}</p>
                      <p className="text-xs text-[#66615A]">
                        {item.selectedColor.name} · {item.selectedMaterial.name} · {item.selectedSize.label}
                      </p>
                    </div>
                    <span className="tabular-nums font-medium">{formatINR(item.unitPrice * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(2)} className="px-6 py-3 border border-[#D8CFC1] text-xs font-medium cursor-pointer">
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-8 py-3 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide cursor-pointer"
                >
                  Proceed to Payment
                </button>
              </div>
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && (
            <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-serif text-3xl">4. Secure Payment</h2>
                <span className="inline-flex items-center gap-1.5 text-xs text-[#4A5D4F]">
                  <Lock className="w-3.5 h-3.5" /> Razorpay Secured
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`p-4 text-left border transition-colors cursor-pointer ${
                      paymentMethod === m
                        ? 'border-[#634633] bg-[#F7F4EF]'
                        : 'border-[#DDD5C9] hover:border-[#A89E91]'
                    }`}
                  >
                    <p className="text-sm font-medium text-[#252525]">{m}</p>
                    <p className="text-[11px] text-[#66615A] mt-0.5">Processed via Razorpay Checkout</p>
                  </button>
                ))}
              </div>

              <div className="p-4 bg-[#EFE9E0] border border-[#DDD5C9] text-xs text-[#4E4840] flex items-start gap-2.5 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#634633] shrink-0 mt-0.5" />
                <span>
                  Payment status is verified strictly server-side using Razorpay cryptographic signature validation and trusted webhooks. Your order will be held in Pending Verification until confirmed by the Node.js backend.
                </span>
              </div>

              <div className="flex gap-3">
                <button type="button" onClick={() => setStep(3)} className="px-6 py-3 border border-[#D8CFC1] text-xs font-medium cursor-pointer">
                  Back
                </button>
                <button
                  type="button"
                  disabled={processing}
                  onClick={handlePlaceOrder}
                  className="flex-1 sm:flex-initial px-10 py-3.5 bg-[#634633] hover:bg-[#4A3324] disabled:opacity-60 text-[#F7F4EF] text-xs font-medium tracking-wide cursor-pointer"
                >
                  {processing ? 'Initializing Razorpay...' : `Pay ${formatINR(cartGrandTotal)} with Razorpay`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Totals Rail */}
        <aside className="lg:col-span-4">
          <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 space-y-4 lg:sticky lg:top-24 tabular-nums text-sm">
            <h3 className="font-serif text-2xl pb-3 border-b border-[#E6DFD4]">Bag Totals</h3>
            <div className="flex justify-between">
              <span className="text-[#66615A]">Subtotal ({cart.length} line items)</span>
              <span>{formatINR(cartSubtotal)}</span>
            </div>
            {cartDiscount > 0 && (
              <div className="flex justify-between text-[#4A5D4F]">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>−{formatINR(cartDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#66615A]">White-Glove Delivery</span>
              <span>{cartShipping === 0 ? 'Complimentary' : formatINR(cartShipping)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#66615A]">GST</span>
              <span>{formatINR(cartTax)}</span>
            </div>
            <div className="pt-3 border-t border-[#DDD5C9] flex justify-between text-lg font-medium">
              <span>Payable Amount</span>
              <span>{formatINR(cartGrandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
