import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/utils/format';
import { COUPONS } from '@/src/data/catalog';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function CartPage() {
  const {
    cart,
    savedForLater,
    cartSubtotal,
    cartDiscount,
    cartShipping,
    cartTax,
    cartGrandTotal,
    appliedCoupon,
    updateCartQuantity,
    removeFromCart,
    saveItemForLater,
    moveSavedToCart,
    removeSavedItem,
    applyCoupon,
    removeCoupon,
  } = useStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = applyCoupon(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="Shopping Bag" description="Review your selected furniture, apply privilege coupons, and proceed to secure Razorpay checkout." />
      <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

      <h1 className="font-serif text-4xl sm:text-6xl text-[#252525] pb-8 border-b border-[#DDD5C9]">
        Shopping Bag
      </h1>

      {cart.length === 0 ? (
        <div className="py-24 text-center bg-[#FBF9F6] border border-[#DDD5C9] mt-10 px-6">
          <ShoppingBag className="w-9 h-9 mx-auto text-[#634633]/50 mb-4" strokeWidth={1.3} />
          <p className="font-serif text-3xl text-[#252525]">Your shopping bag is empty</p>
          <p className="text-sm text-[#66615A] mt-2 max-w-sm mx-auto">
            Explore our heirloom walnut sofas, fluted teak dining tables, and travertine monoliths.
          </p>
          <Link to="/products" className="inline-block mt-6 px-7 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-8">
          {/* Bag Items */}
          <div className="lg:col-span-8 divide-y divide-[#DDD5C9]">
            {cart.map((item) => (
              <div key={item.id} className="py-6 flex flex-col sm:flex-row gap-6">
                <Link to={`/product/${item.slug}`} className="sm:w-44 aspect-[4/3] bg-[#EAE3D8] shrink-0 overflow-hidden">
                  <SmartImage src={item.image} alt={item.name} />
                </Link>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between gap-4">
                      <Link to={`/product/${item.slug}`} className="font-serif text-2xl text-[#252525] hover:text-[#634633]">
                        {item.name}
                      </Link>
                      <span className="text-base font-medium tabular-nums shrink-0">
                        {formatINR(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                    <p className="text-xs text-[#66615A] mt-1">
                      {item.selectedColor.name} · {item.selectedMaterial.name} · {item.selectedSize.label}
                    </p>
                    <p className="text-[11px] text-[#777777] mt-1">
                      Estimated dispatch: {item.leadTimeWeeks} · GST {item.taxPercent}%
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 mt-5">
                    <div className="inline-flex items-center border border-[#D8CFC1] bg-[#FBF9F6]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#EAE3D8] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-9 text-center text-xs tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="w-8 h-8 flex items-center justify-center hover:bg-[#EAE3D8] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 text-xs text-[#66615A]">
                      <button
                        type="button"
                        onClick={() => saveItemForLater(item.id)}
                        className="hover:text-[#252525] underline underline-offset-4 cursor-pointer"
                      >
                        Save for later
                      </button>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="inline-flex items-center gap-1 hover:text-[#8E4A38] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="pt-6">
              <Link to="/products" className="text-xs font-medium underline underline-offset-4 hover:text-[#634633]">
                Continue Shopping
              </Link>
            </div>
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4">
            <div className="bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
              <h2 className="font-serif text-3xl text-[#252525]">Order Summary</h2>

              {/* Coupon Box */}
              <div className="space-y-2 pb-5 border-b border-[#E6DFD4]">
                <form onSubmit={handleCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (AARANYA10)"
                      className="w-full bg-[#F7F4EF] border border-[#D8CFC1] pl-8 pr-3 py-2 text-xs uppercase focus:border-[#634633] focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#252525] text-[#F7F4EF] text-xs font-medium hover:bg-[#634633] cursor-pointer"
                  >
                    Apply
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="flex items-center justify-between text-xs text-[#4A5D4F] bg-[#EFE9E0] px-3 py-2">
                    <span>{appliedCoupon.code} applied</span>
                    <button type="button" onClick={removeCoupon} aria-label="Remove coupon" className="cursor-pointer">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {couponMsg && !appliedCoupon && (
                  <p className={`text-[11px] ${couponMsg.ok ? 'text-[#4A5D4F]' : 'text-[#8E4A38]'}`}>
                    {couponMsg.text}
                  </p>
                )}

                <div className="text-[11px] text-[#777777] pt-1">
                  Available codes: {COUPONS.map((c) => c.code).join(' · ')}
                </div>
              </div>

              <div className="space-y-3 text-sm tabular-nums">
                <div className="flex justify-between">
                  <span className="text-[#66615A]">Subtotal</span>
                  <span>{formatINR(cartSubtotal)}</span>
                </div>
                {cartDiscount > 0 && (
                  <div className="flex justify-between text-[#4A5D4F]">
                    <span>Privilege Discount</span>
                    <span>−{formatINR(cartDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#66615A]">White-Glove Shipping</span>
                  <span>{cartShipping === 0 ? 'Complimentary' : formatINR(cartShipping)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#66615A]">Estimated GST</span>
                  <span>{formatINR(cartTax)}</span>
                </div>
                <div className="pt-4 border-t border-[#DDD5C9] flex justify-between text-lg font-medium text-[#252525]">
                  <span>Grand Total</span>
                  <span>{formatINR(cartGrandTotal)}</span>
                </div>
              </div>

              <Link
                to="/checkout"
                className="w-full inline-flex items-center justify-center gap-2 py-4 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors"
              >
                Proceed to Checkout
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <p className="text-[11px] text-[#777777] text-center">
                Razorpay encrypted payment · UPI, Cards & Net Banking
              </p>
            </div>
          </aside>
        </div>
      )}

      {/* Saved for Later */}
      {savedForLater.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#DDD5C9]">
          <h2 className="font-serif text-3xl text-[#252525] mb-6">Saved for Later</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedForLater.map((item) => (
              <div key={item.id} className="border border-[#E6DFD4] bg-[#FBF9F6] p-4 flex flex-col">
                <div className="aspect-[4/3] bg-[#EAE3D8] mb-3 overflow-hidden">
                  <SmartImage src={item.image} alt={item.name} />
                </div>
                <p className="font-serif text-xl">{item.name}</p>
                <p className="text-xs text-[#66615A] mt-0.5">{item.selectedColor.name}</p>
                <p className="text-sm font-medium tabular-nums mt-2">{formatINR(item.unitPrice)}</p>
                <div className="flex gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => moveSavedToCart(item.id)}
                    className="flex-1 py-2 bg-[#252525] text-[#F7F4EF] text-xs cursor-pointer"
                  >
                    Move to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSavedItem(item.id)}
                    aria-label="Remove saved item"
                    className="px-3 border border-[#D8CFC1] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
