import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { LayoutGrid, List, Search, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES, HOME_CATEGORIES, OFFICE_CATEGORIES, PRODUCTS } from '@/src/data/catalog';
import { ProductCard } from '@/src/components/ui/ProductCard';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';

interface ProductsPageProps {
  forcedCategorySlug?: string;
  headingOverride?: string;
  descriptionOverride?: string;
}

export function ProductsPage({
  forcedCategorySlug,
  headingOverride,
  descriptionOverride,
}: ProductsPageProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramDomain = searchParams.get('domain');
  const paramQuery = searchParams.get('q') || '';
  const paramCollection = searchParams.get('collection') || 'all';
  const paramRoom = searchParams.get('room') || 'all';
  const paramWorkspace = searchParams.get('workspace') || 'all';
  const paramSort = searchParams.get('sort') || 'popular';

  const [domain, setDomain] = useState<'all' | 'home' | 'office'>(
    paramDomain === 'home' || paramDomain === 'office' ? paramDomain : 'all'
  );
  const [query, setQuery] = useState(paramQuery);
  const [category, setCategory] = useState(forcedCategorySlug || 'all');
  const [collection, setCollection] = useState(paramCollection);
  const [room, setRoom] = useState(paramRoom);
  const [workspace, setWorkspace] = useState(paramWorkspace);
  const [material, setMaterial] = useState('all');
  const [color, setColor] = useState('all');
  const [maxPrice, setMaxPrice] = useState(400000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState(paramSort);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);

  // Sync state when navigating via mega-menu or query links
  useEffect(() => {
    if (paramDomain === 'home' || paramDomain === 'office') setDomain(paramDomain);
    else if (!forcedCategorySlug) setDomain('all');
    setRoom(paramRoom);
    setWorkspace(paramWorkspace);
    setCollection(paramCollection);
    setQuery(paramQuery);
    setSortBy(paramSort);
  }, [paramDomain, paramRoom, paramWorkspace, paramCollection, paramQuery, paramSort, forcedCategorySlug]);

  useEffect(() => {
    if (forcedCategorySlug) {
      setCategory(forcedCategorySlug);
    } else {
      setCategory('all');
    }
  }, [forcedCategorySlug]);

  const activeCategory = forcedCategorySlug || category;

  const collections = useMemo(() => Array.from(new Set(PRODUCTS.map((p) => p.collection))), []);
  const materials = ['boucle', 'linen', 'leather', 'walnut', 'teak', 'oak', 'travertine'];
  const colors = ['Warm Ivory', 'Raw Oat', 'Deep Walnut', 'Smoked Teak', 'Cognac Saddle', 'Natural Oak'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (!forcedCategorySlug && domain !== 'all' && p.domain !== domain) return false;
      if (activeCategory === 'office-furniture') {
        if (p.domain !== 'office') return false;
      } else if (activeCategory !== 'all' && p.categorySlug !== activeCategory) {
        return false;
      }
      if (collection !== 'all' && p.collection !== collection) return false;
      if (room !== 'all' && p.room !== room) return false;
      if (workspace !== 'all' && p.workspace !== workspace) return false;
      if (material !== 'all' && !p.materials.some((m) => m.type === material)) return false;
      if (color !== 'all' && !p.colors.some((c) => c.name.toLowerCase().includes(color.toLowerCase()))) return false;
      if (p.price > maxPrice) return false;
      if (inStockOnly && !p.inStock) return false;
      if (
        q &&
        !`${p.name} ${p.shortDescription} ${p.categoryName} ${p.collection} ${p.domain}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return b.popularityScore - a.popularityScore;
    });
  }, [forcedCategorySlug, domain, activeCategory, collection, room, workspace, material, color, maxPrice, inStockOnly, query, sortBy]);

  const handleDomainSwitch = (next: 'all' | 'home' | 'office') => {
    setDomain(next);
    setCategory('all');
    setRoom('all');
    setWorkspace('all');
    const nextParams = new URLSearchParams(searchParams);
    if (next === 'all') nextParams.delete('domain');
    else nextParams.set('domain', next);
    nextParams.delete('room');
    nextParams.delete('workspace');
    setSearchParams(nextParams);
  };

  const resetFilters = () => {
    setQuery('');
    setDomain('all');
    if (!forcedCategorySlug) setCategory('all');
    setCollection('all');
    setRoom('all');
    setWorkspace('all');
    setMaterial('all');
    setColor('all');
    setMaxPrice(400000);
    setInStockOnly(false);
    setSearchParams({});
  };

  const title =
    headingOverride ||
    (activeCategory !== 'all'
      ? CATEGORIES.find((c) => c.slug === activeCategory)?.name || 'Collection'
      : domain === 'home'
      ? 'Home Furniture'
      : domain === 'office'
      ? 'Office Furniture'
      : 'The Collection');

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead
        title={title}
        description={
          descriptionOverride ||
          'Browse luxury Home and Office furniture crafted in India. Filter by category, workspace, material, finish, and price.'
        }
      />
      <Breadcrumbs items={[{ label: title }]} />

      <div className="pb-8 border-b border-[#DDD5C9] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#242321]">{title}</h1>
          <p className="text-sm text-[#66615A] mt-3 max-w-2xl leading-relaxed">
            {descriptionOverride ||
              'Architectural Home and Office pieces crafted to order in solid American walnut, Burma teak, and travertine.'}
          </p>
        </div>

        {/* Equal-Prominence Domain Segmented Filter */}
        {!forcedCategorySlug && (
          <div className="inline-flex items-center border border-[#D8CFC1] bg-[#FFFFFF] p-1 shrink-0 self-start md:self-auto">
            {(
              [
                ['all', 'All Pieces'],
                ['home', 'Home Furniture'],
                ['office', 'Office Furniture'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => handleDomainSwitch(val)}
                className={`px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  domain === val
                    ? 'bg-[#242321] text-[#FFFFFF]'
                    : 'text-[#66615A] hover:text-[#242321]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="py-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E6DFD4]">
        <div className="flex items-center gap-3 flex-1 min-w-[220px] max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by name, timber, room or workspace..."
              className="w-full bg-[#FFFFFF] border border-[#DDD5C9] pl-9 pr-3 py-2 text-xs focus:border-[#74543C] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-[#DDD5C9] bg-[#FFFFFF] text-xs font-medium hover:border-[#74543C] lg:hidden cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs text-[#66615A] tabular-nums hidden sm:inline">
            {filtered.length} pieces
          </span>
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#FFFFFF] border border-[#DDD5C9] px-3 py-2 text-xs text-[#242321] focus:border-[#74543C] focus:outline-none cursor-pointer"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Customer Rating</option>
          </select>

          <div className="hidden sm:flex items-center border border-[#DDD5C9]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className={`p-2 cursor-pointer ${viewMode === 'grid' ? 'bg-[#242321] text-[#FFFFFF]' : 'text-[#66615A]'}`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className={`p-2 cursor-pointer ${viewMode === 'list' ? 'bg-[#242321] text-[#FFFFFF]' : 'text-[#66615A]'}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
        {/* Sidebar Filters */}
        <aside
          className={`${
            filtersOpen ? 'block' : 'hidden'
          } lg:block lg:col-span-3 space-y-8 border-b lg:border-b-0 lg:border-r border-[#E6DFD4] pb-8 lg:pb-0 lg:pr-8`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-xs font-medium tracking-wide text-[#242321]">Refine Results</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-[#74543C] hover:underline cursor-pointer"
            >
              Reset all
            </button>
          </div>

          {!forcedCategorySlug && (
            <div className="space-y-5">
              <div>
                <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#74543C] mb-2.5">Home Furniture</h3>
                <ul className="space-y-1 text-xs">
                  {HOME_CATEGORIES.map((c) => (
                    <li key={c.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          setDomain('home');
                          setCategory(c.slug);
                        }}
                        className={`w-full text-left py-1 flex justify-between cursor-pointer ${
                          category === c.slug ? 'text-[#74543C] font-medium' : 'text-[#66615A] hover:text-[#242321]'
                        }`}
                      >
                        <span>{c.name}</span>
                        <span className="tabular-nums opacity-60">{c.itemCount}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#E6DFD4]">
                <h3 className="text-[11px] uppercase tracking-[0.14em] text-[#B69A70] mb-2.5">Office Furniture</h3>
                <ul className="space-y-1 text-xs">
                  {OFFICE_CATEGORIES.filter((c) => c.slug !== 'office-furniture').map((c) => (
                    <li key={c.slug}>
                      <button
                        type="button"
                        onClick={() => {
                          setDomain('office');
                          setCategory(c.slug);
                        }}
                        className={`w-full text-left py-1 flex justify-between cursor-pointer ${
                          category === c.slug ? 'text-[#74543C] font-medium' : 'text-[#66615A] hover:text-[#242321]'
                        }`}
                      >
                        <span>{c.name}</span>
                        <span className="tabular-nums opacity-60">{c.itemCount}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-medium text-[#242321] mb-3">Collection</h3>
            <div className="flex flex-wrap gap-1.5">
              {['all', ...collections].map((col) => (
                <button
                  key={col}
                  type="button"
                  onClick={() => setCollection(col)}
                  className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                    collection === col
                      ? 'bg-[#242321] text-[#FFFFFF] border-[#242321]'
                      : 'border-[#D8CFC1] text-[#4E4840] hover:border-[#74543C]'
                  }`}
                >
                  {col === 'all' ? 'All' : col}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <h3 className="text-xs font-medium text-[#242321] mb-2">Room (Home)</h3>
              <select
                value={room}
                onChange={(e) => setRoom(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#DDD5C9] px-3 py-2 text-xs cursor-pointer"
              >
                <option value="all">All Rooms</option>
                <option value="living-room">Living Room</option>
                <option value="bedroom">Bedroom</option>
                <option value="dining-room">Dining Room</option>
                <option value="storage">Storage</option>
                <option value="decor">Decor</option>
              </select>
            </div>

            <div>
              <h3 className="text-xs font-medium text-[#242321] mb-2">Workspace (Office)</h3>
              <select
                value={workspace}
                onChange={(e) => setWorkspace(e.target.value)}
                className="w-full bg-[#FFFFFF] border border-[#DDD5C9] px-3 py-2 text-xs cursor-pointer"
              >
                <option value="all">All Workspaces</option>
                <option value="executive-office">Executive Office</option>
                <option value="workstations">Workstations</option>
                <option value="conference-room">Conference Room</option>
                <option value="office-seating">Office Seating</option>
                <option value="office-storage">Office Storage</option>
              </select>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[#242321] mb-3">Material</h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setMaterial('all')}
                className={`px-2.5 py-1 text-xs border cursor-pointer ${material === 'all' ? 'bg-[#74543C] text-[#FFFFFF] border-[#74543C]' : 'border-[#D8CFC1] text-[#66615A]'}`}
              >
                All
              </button>
              {materials.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMaterial(m)}
                  className={`px-2.5 py-1 text-xs capitalize border cursor-pointer ${
                    material === m ? 'bg-[#74543C] text-[#FFFFFF] border-[#74543C]' : 'border-[#D8CFC1] text-[#66615A]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-medium text-[#242321] mb-3">Color Tone</h3>
            <div className="space-y-1.5 text-xs">
              <button
                type="button"
                onClick={() => setColor('all')}
                className={`block cursor-pointer ${color === 'all' ? 'text-[#74543C] font-medium' : 'text-[#66615A]'}`}
              >
                All Finishes
              </button>
              {colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`block cursor-pointer ${color === c ? 'text-[#74543C] font-medium' : 'text-[#66615A] hover:text-[#242321]'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-2">
              <span className="font-medium text-[#242321]">Max Price</span>
              <span className="tabular-nums text-[#66615A]">₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
            <input
              type="range"
              min={20000}
              max={400000}
              step={10000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#74543C]"
            />
          </div>

          <label className="flex items-center gap-2 text-xs text-[#242321] cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="accent-[#74543C]"
            />
            In stock & ready for dispatch
          </label>
        </aside>

        {/* Product Results */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <div className="py-24 text-center border border-[#DDD5C9] bg-[#FFFFFF] px-6">
              <X className="w-6 h-6 mx-auto text-[#8B847A] mb-3" />
              <p className="font-serif text-3xl text-[#242321]">No pieces match these filters</p>
              <p className="text-sm text-[#66615A] mt-2">Try widening your price range or clearing category filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-6 px-6 py-2.5 bg-[#242321] text-[#FFFFFF] text-xs font-medium cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12'
                    : 'flex flex-col'
                }
              >
                {filtered.slice(0, visibleCount).map((product) => (
                  <ProductCard key={product.id} product={product} variant={viewMode} />
                ))}
              </div>

              {filtered.length > visibleCount && (
                <div className="mt-14 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((n) => n + 6)}
                    className="px-8 py-3 border border-[#242321] text-[#242321] hover:bg-[#242321] hover:text-[#FFFFFF] text-xs font-medium tracking-wide transition-colors cursor-pointer"
                  >
                    Load More Pieces ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
