import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Heart, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/utils/format';
import { SmartImage } from './SmartImage';

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct, addToCart, toggleWishlist, isWishlisted } = useStore();
  const [colorIdx, setColorIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);

  useEffect(() => {
    setColorIdx(0);
    setSizeIdx(0);
  }, [quickViewProduct?.id]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [quickViewProduct, setQuickViewProduct]);

  return (
    <AnimatePresence>
      {quickViewProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Quick view ${quickViewProduct.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickViewProduct(null)}
            className="absolute inset-0 bg-[#1B1917]/55"
          />
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.25 }}
            className="relative z-10 w-full max-w-4xl bg-[#F7F4EF] border border-[#DDD5C9] grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute top-4 right-4 z-20 w-9 h-9 bg-[#F7F4EF] border border-[#DDD5C9] flex items-center justify-center hover:border-[#634633] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="md:col-span-6 bg-[#EAE3D8] min-h-[280px] aspect-[4/3] md:aspect-auto">
              <SmartImage
                src={quickViewProduct.images[0].url}
                alt={quickViewProduct.name}
                objectPosition={quickViewProduct.images[0].objectPosition}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-[#66615A] mb-2">
                  {quickViewProduct.categoryName} · {quickViewProduct.collection} · SKU {quickViewProduct.sku}
                </p>
                <h2 className="font-serif text-3xl text-[#252525] leading-tight">{quickViewProduct.name}</h2>
                <div className="flex items-baseline gap-3 mt-3 tabular-nums">
                  <span className="text-xl font-medium text-[#252525]">
                    {formatINR(
                      quickViewProduct.price +
                        (quickViewProduct.sizes[sizeIdx]?.priceDelta || 0)
                    )}
                  </span>
                  <span className="text-sm text-[#777777] line-through">
                    {formatINR(
                      quickViewProduct.originalPrice +
                        (quickViewProduct.sizes[sizeIdx]?.priceDelta || 0)
                    )}
                  </span>
                </div>
                <p className="text-sm text-[#66615A] mt-4 leading-relaxed">
                  {quickViewProduct.shortDescription}
                </p>

                {/* Color Selection */}
                <div className="mt-6">
                  <p className="text-xs text-[#66615A] mb-2">
                    Finish: <span className="text-[#252525] font-medium">{quickViewProduct.colors[colorIdx]?.name}</span>
                  </p>
                  <div className="flex items-center gap-2.5">
                    {quickViewProduct.colors.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setColorIdx(idx)}
                        aria-label={`Select color ${c.name}`}
                        className={`w-7 h-7 rounded-full border cursor-pointer transition-transform ${
                          colorIdx === idx ? 'ring-2 ring-offset-2 ring-[#634633] scale-105 border-white' : 'border-black/15'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Size Selection */}
                <div className="mt-5">
                  <p className="text-xs text-[#66615A] mb-2">Dimension</p>
                  <div className="flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSizeIdx(idx)}
                        className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                          sizeIdx === idx
                            ? 'bg-[#252525] text-[#F7F4EF] border-[#252525]'
                            : 'border-[#D8CFC1] text-[#252525] hover:border-[#634633]'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-4 border-t border-[#DDD5C9]">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      addToCart(quickViewProduct, {
                        color: quickViewProduct.colors[colorIdx],
                        size: quickViewProduct.sizes[sizeIdx],
                      });
                      setQuickViewProduct(null);
                    }}
                    className="flex-1 py-3 px-5 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors cursor-pointer"
                  >
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(quickViewProduct.id)}
                    aria-label="Toggle wishlist"
                    className="px-3.5 border border-[#D8CFC1] hover:border-[#634633] flex items-center justify-center cursor-pointer"
                  >
                    <Heart
                      className={`w-4 h-4 ${isWishlisted(quickViewProduct.id) ? 'fill-[#634633] text-[#634633]' : ''}`}
                    />
                  </button>
                </div>

                <Link
                  to={`/product/${quickViewProduct.slug}`}
                  onClick={() => setQuickViewProduct(null)}
                  className="inline-flex items-center justify-center gap-2 py-2.5 text-xs font-medium text-[#252525] hover:text-[#634633] transition-colors"
                >
                  Open Full Details & 3D Studio
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
