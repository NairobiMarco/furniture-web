import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Search, Trash2 } from 'lucide-react';
import { CATEGORIES, PRODUCTS } from '@/src/data/catalog';
import { useStore } from '@/src/context/StoreContext';
import { ProductCard } from '@/src/components/ui/ProductCard';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { formatINR } from '@/src/utils/format';

const POPULAR_SEARCHES = ['Bouclé Sofa', 'Teak Dining Table', 'Saddle Leather', 'Platform Bed', 'Travertine', 'Walnut Desk'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { searchHistory, addSearchHistory, clearSearchHistory } = useStore();
  const [query, setQuery] = useState(searchParams.get('q') || '');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter((p) =>
      `${p.name} ${p.shortDescription} ${p.categoryName} ${p.collection} ${p.materials.map((m) => m.name).join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    addSearchHistory(query.trim());
    setSearchParams({ q: query.trim() });
  };

  const applyTerm = (term: string) => {
    setQuery(term);
    addSearchHistory(term);
    setSearchParams({ q: term });
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="Search Collection" description="Search Aaranya Atelier furniture by piece name, timber, room, or category." />
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <div className="max-w-3xl mx-auto py-8 sm:py-12">
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] text-center">Search the Atelier</h1>
        <form onSubmit={handleSubmit} className="mt-8 flex items-center border-b-2 border-[#252525] pb-2">
          <Search className="w-5 h-5 text-[#66615A] mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a furniture name, category, or material..."
            className="flex-1 bg-transparent text-lg text-[#252525] placeholder:text-[#8B847A] focus:outline-none"
          />
          <button
            type="submit"
            className="px-5 py-2 bg-[#252525] text-[#F7F4EF] text-xs font-medium hover:bg-[#634633] transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Suggestions & History */}
        <div className="mt-6 flex flex-col gap-5">
          <div>
            <p className="text-xs text-[#66615A] mb-2.5">Popular Searches</p>
            <div className="flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => applyTerm(term)}
                  className="px-3.5 py-1.5 text-xs border border-[#D8CFC1] bg-[#FBF9F6] hover:border-[#634633] transition-colors cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          {searchHistory.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs text-[#66615A]">Recent Searches</p>
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="inline-flex items-center gap-1 text-[11px] text-[#66615A] hover:text-[#252525] cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-3">
                {searchHistory.map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => applyTerm(h)}
                    className="inline-flex items-center gap-1.5 text-xs text-[#252525] hover:text-[#634633] cursor-pointer"
                  >
                    <Clock className="w-3 h-3 opacity-60" />
                    {h}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results or Curated Categories */}
      {query.trim() ? (
        <div className="pt-8 border-t border-[#DDD5C9]">
          <p className="text-xs text-[#66615A] mb-8 tabular-nums">
            Showing {results.length} result(s) for “{query}”
          </p>
          {results.length === 0 ? (
            <div className="py-16 text-center bg-[#FBF9F6] border border-[#DDD5C9]">
              <p className="font-serif text-3xl text-[#252525]">No pieces found</p>
              <p className="text-sm text-[#66615A] mt-2">
                Try searching for broader terms like “walnut”, “sofa”, or “dining”.
              </p>
              <Link to="/products" className="inline-block mt-6 px-6 py-2.5 bg-[#634633] text-[#F7F4EF] text-xs font-medium">
                Browse Entire Catalog
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {results.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="pt-10 border-t border-[#DDD5C9]">
          <h2 className="font-serif text-3xl text-[#252525] mb-6">Explore by Department</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-12">
            {CATEGORIES.slice(0, 5).map((cat) => (
              <Link key={cat.slug} to={`/category/${cat.slug}`} className="group block">
                <div className="aspect-[4/3] bg-[#EAE3D8] overflow-hidden mb-2">
                  <SmartImage src={cat.heroImage} alt={cat.name} objectPosition={cat.objectPosition} />
                </div>
                <p className="font-serif text-lg group-hover:text-[#634633]">{cat.name}</p>
              </Link>
            ))}
          </div>

          <h2 className="font-serif text-3xl text-[#252525] mb-6">Suggested Pieces</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTS.slice(0, 4).map((p) => (
              <Link key={p.id} to={`/product/${p.slug}`} className="flex gap-3 p-3 bg-[#FBF9F6] border border-[#E6DFD4] hover:border-[#634633] transition-colors">
                <div className="w-20 aspect-[4/3] bg-[#EAE3D8] shrink-0 overflow-hidden">
                  <SmartImage src={p.images[0].url} alt={p.name} />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base text-[#252525] truncate">{p.name}</p>
                  <p className="text-[11px] text-[#66615A]">{p.categoryName}</p>
                  <p className="text-xs font-medium tabular-nums mt-1">{formatINR(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
