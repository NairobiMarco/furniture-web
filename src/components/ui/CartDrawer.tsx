import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/utils/format';
import { SmartImage } from './SmartImage';

export function CartDrawer() {
  const {
    cart,
    cartDrawerOpen,
    setCartDrawerOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    cartShipping,
  } = useStore();

  useEffect(() => {
    if (!cartDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartDrawerOpen, setCartDrawerOpen]);

  return (
    <AnimatePresence>
      {cartDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartDrawerOpen(false)}
            className="absolute inset-0 bg-[#1B1917]/50"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-[#F7F4EF] border-l border-[#DDD5C9] flex flex-col h-full"
          >
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#DDD5C9]">
              <div>
                <h2 className="font-serif text-2xl text-[#252525]">Your Bag</h2>
                <p className="text-xs text-[#66615A] tabular-nums">
                  {cart.reduce((s, i) => s + i.quantity, 0)} selected piece(s)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartDrawerOpen(false)}
                aria-label="Close bag"
                className="w-9 h-9 flex items-center justify-center hover:bg-[#EAE3D8] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <ShoppingBag className="w-9 h-9 text-[#634633]/50 mb-4" strokeWidth={1.3} />
                <p className="font-serif text-2xl text-[#252525]">Your bag is empty</p>
                <p className="text-sm text-[#66615A] mt-2 max-w-xs">
                  Explore heirloom silhouettes crafted in solid American walnut, Burma teak, and travertine.
                </p>
                <Link
                  to="/products"
                  onClick={() => setCartDrawerOpen(false)}
                  className="mt-6 px-6 py-3 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors"
                >
                  Explore Collection
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#E3DBD0]">
                  {cart.map((item) => (
                    <div key={item.id} className="py-5 flex gap-4">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={() => setCartDrawerOpen(false)}
                        className="w-24 aspect-[4/3] bg-[#EAE3D8] shrink-0 overflow-hidden"
                      >
                        <SmartImage src={item.image} alt={item.name} />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={() => setCartDrawerOpen(false)}
                            className="font-serif text-lg text-[#252525] leading-tight hover:text-[#634633] truncate"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="text-[#777777] hover:text-[#8E4A38] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-[#66615A] mt-1 truncate">
                          {item.selectedColor.name} · {item.selectedMaterial.name}
                        </p>
                        <p className="text-[11px] text-[#777777] mt-0.5">{item.selectedSize.label}</p>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#D8CFC1]">
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#EAE3D8] cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="w-7 h-7 flex items-center justify-center hover:bg-[#EAE3D8] cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-sm font-medium text-[#252525] tabular-nums">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 border-t border-[#DDD5C9] bg-[#FBF9F6] space-y-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#66615A]">Subtotal</span>
                      <span className="tabular-nums font-medium">{formatINR(cartSubtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#66615A]">White-Glove Delivery</span>
                      <span className="tabular-nums">
                        {cartShipping === 0 ? 'Complimentary' : formatINR(cartShipping)}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#777777]">GST and coupon codes calculated at cart & checkout.</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Link
                      to="/cart"
                      onClick={() => setCartDrawerOpen(false)}
                      className="py-3 text-center text-xs font-medium border border-[#252525] text-[#252525] hover:bg-[#EAE3D8] transition-colors"
                    >
                      View Bag
                    </Link>
                    <Link
                      to="/checkout"
                      onClick={() => setCartDrawerOpen(false)}
                      className="py-3 text-center text-xs font-medium bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] transition-colors"
                    >
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
