import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Plus, Star } from 'lucide-react';
import { Product } from '@/src/types';
import { formatINR, getDiscountPercent } from '@/src/utils/format';
import { useStore } from '@/src/context/StoreContext';
import { SmartImage } from './SmartImage';

interface ProductCardProps {
  product: Product;
  variant?: 'grid' | 'list';
}

export function ProductCard({ product, variant = 'grid' }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, setQuickViewProduct } = useStore();
  const [hovered, setHovered] = useState(false);
  const wished = isWishlisted(product.id);
  const discount = getDiscountPercent(product.originalPrice, product.price);
  const primaryImage = product.images[0];
  const alternateImage = product.images[1] || product.images[0];

  if (variant === 'list') {
    return (
      <article className="group grid grid-cols-1 md:grid-cols-12 gap-6 py-8 border-b border-[#DDD5C9]">
        <div className="md:col-span-4 relative aspect-[4/3] bg-[#EDE6DB] overflow-hidden">
          <Link to={`/product/${product.slug}`} className="block w-full h-full">
            <SmartImage
              src={primaryImage.url}
              alt={product.name}
              objectPosition={primaryImage.objectPosition}
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
          </Link>
        </div>

        <div className="md:col-span-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4 text-xs text-[#66615A] mb-2">
              <div className="flex items-center gap-2">
                <span>{product.categoryName}</span>
                <span aria-hidden="true">·</span>
                <span>{product.collection}</span>
                {product.badge && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#634633] font-medium">{product.badge}</span>
                  </>
                )}
              </div>
              <span className="inline-flex items-center gap-1 tabular-nums text-[#252525]">
                <Star className="w-3.5 h-3.5 fill-[#634633] text-[#634633]" />
                {product.rating.toFixed(1)}
              </span>
            </div>

            <Link to={`/product/${product.slug}`}>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#252525] group-hover:text-[#634633] transition-colors">
                {product.name}
              </h3>
            </Link>
            <p className="text-sm text-[#66615A] mt-2 max-w-2xl leading-relaxed">
              {product.shortDescription}
            </p>
            <div className="flex items-center gap-2 mt-4">
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.id}
                  title={color.name}
                  className="w-3.5 h-3.5 rounded-full border border-black/15"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
              <span className="text-xs text-[#66615A] ml-1">
                {product.colors.length} finishes · 3D Studio Ready
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-[#E6DFD4]">
            <div className="flex items-baseline gap-2.5 tabular-nums">
              <span className="text-lg font-medium text-[#252525]">{formatINR(product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="text-sm text-[#777777] line-through">{formatINR(product.originalPrice)}</span>
                  <span className="text-xs text-[#634633] font-medium">Save {discount}%</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                className="p-2.5 border border-[#D8CFC1] hover:border-[#634633] text-[#252525] transition-colors cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-[#634633] text-[#634633]' : ''}`} />
              </button>
              <button
                type="button"
                onClick={() => setQuickViewProduct(product)}
                className="px-4 py-2.5 text-xs font-medium border border-[#D8CFC1] hover:border-[#634633] text-[#252525] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Quick View
              </button>
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="px-5 py-2.5 text-xs font-medium bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className="group flex flex-col h-full transition-transform duration-300 ease-out hover:-translate-y-0.5"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/3] bg-[#EAE3D8] overflow-hidden mb-4">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <SmartImage
            src={hovered ? alternateImage.url : primaryImage.url}
            alt={product.name}
            objectPosition={hovered ? alternateImage.objectPosition : primaryImage.objectPosition}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        {/* Quiet single top-left tag */}
        {product.badge && (
          <span className="pointer-events-none absolute top-3 left-3 text-[11px] font-medium tracking-wide bg-[#F7F4EF]/95 text-[#252525] px-2.5 py-1">
            {product.badge}
          </span>
        )}

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute top-3 right-3 w-9 h-9 bg-[#F7F4EF]/95 hover:bg-white flex items-center justify-center text-[#252525] transition-colors cursor-pointer"
        >
          <Heart className={`w-4 h-4 ${wished ? 'fill-[#634633] text-[#634633]' : ''}`} strokeWidth={1.6} />
        </button>

        {/* Subtle hover quick actions */}
        <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 focus-within:opacity-100 focus-within:translate-y-0 transition-all duration-200">
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add to Bag
          </button>
          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 bg-[#F7F4EF] hover:bg-white text-[#252525] flex items-center justify-center transition-colors shrink-0 cursor-pointer"
          >
            <Eye className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[11px] text-[#66615A] mb-1">
        <span className="truncate">
          {product.categoryName} <span aria-hidden="true">·</span> {product.collection}
        </span>
        <span className="inline-flex items-center gap-1 tabular-nums text-[#252525] shrink-0">
          <Star className="w-3 h-3 fill-[#634633] text-[#634633]" />
          {product.rating.toFixed(1)}
        </span>
      </div>

      <Link to={`/product/${product.slug}`} className="block">
        <h3 className="font-serif text-xl text-[#252525] group-hover:text-[#634633] transition-colors leading-snug">
          {product.name}
        </h3>
      </Link>

      <p className="text-xs text-[#66615A] mt-1 line-clamp-1">{product.shortDescription}</p>

      <div className="mt-auto pt-3 flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-[15px] font-medium text-[#252525]">{formatINR(product.price)}</span>
          {discount > 0 && (
            <span className="text-xs text-[#777777] line-through">{formatINR(product.originalPrice)}</span>
          )}
        </div>
        {discount > 0 && <span className="text-[11px] text-[#634633] font-medium">{discount}% off</span>}
      </div>
    </article>
  );
}
