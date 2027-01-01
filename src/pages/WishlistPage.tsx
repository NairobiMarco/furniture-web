import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { PRODUCTS } from '@/src/data/catalog';
import { useStore } from '@/src/context/StoreContext';
import { formatINR } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const items = wishlist
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="Wishlist" description="Your saved luxury furniture silhouettes from Aaranya Atelier." />
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />

      <div className="pb-8 border-b border-[#DDD5C9]">
        <h1 className="font-serif text-4xl sm:text-6xl text-[#252525]">Saved Wishlist</h1>
        <p className="text-sm text-[#66615A] mt-2 tabular-nums">{items.length} curated piece(s)</p>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center bg-[#FBF9F6] border border-[#DDD5C9] mt-10 px-6">
          <Heart className="w-8 h-8 mx-auto text-[#634633]/50 mb-4" strokeWidth={1.3} />
          <p className="font-serif text-3xl text-[#252525]">No pieces saved yet</p>
          <p className="text-sm text-[#66615A] mt-2 max-w-sm mx-auto">
            Curate your private collection of walnut tables, bouclé sofas, and lighting as you browse.
          </p>
          <Link to="/products" className="inline-block mt-6 px-7 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pt-10">
          {items.map((product) => (
            <div key={product.id} className="flex flex-col border-b border-[#DDD5C9] pb-6">
              <Link to={`/product/${product.slug}`} className="aspect-[4/3] bg-[#EAE3D8] overflow-hidden mb-4">
                <SmartImage src={product.images[0].url} alt={product.name} objectPosition={product.images[0].objectPosition} />
              </Link>
              <p className="text-[11px] text-[#66615A]">
                {product.categoryName} · {product.inStock ? 'In Stock' : 'Made to Order'}
              </p>
              <Link to={`/product/${product.slug}`} className="font-serif text-2xl text-[#252525] hover:text-[#634633] mt-1">
                {product.name}
              </Link>
              <p className="text-sm font-medium tabular-nums mt-2">{formatINR(product.price)}</p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => addToCart(product)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] text-xs font-medium transition-colors cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  Move to Bag
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={`Remove ${product.name}`}
                  className="px-3.5 border border-[#D8CFC1] hover:border-[#8E4A38] hover:text-[#8E4A38] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
