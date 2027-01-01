import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Box } from 'lucide-react';
import {
  BRAND_IMAGES,
  COLLECTIONS,
  HOME_CATEGORIES,
  OFFICE_CATEGORIES,
  PRODUCTS,
  ROOMS,
  TESTIMONIALS,
  WORKSPACES,
} from '@/src/data/catalog';
import { ProductCard } from '@/src/components/ui/ProductCard';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { api } from '@/src/services/api';
import { useStore } from '@/src/context/StoreContext';

const LazyFurniture3DViewer = lazy(() =>
  import('@/src/components/three/Furniture3DViewer').then((m) => ({
    default: m.Furniture3DViewer,
  }))
);

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { showToast } = useStore();
  const showcaseRef = useRef<HTMLDivElement>(null);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [showcaseSwatchIdx, setShowcaseSwatchIdx] = useState(0);
  const [studioActivated, setStudioActivated] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Balanced Home + Office showcase pieces in Interactive 3D Studio
  const showcaseProducts = [
    PRODUCTS.find((p) => p.modelType === 'sofa') || PRODUCTS[0],
    PRODUCTS.find((p) => p.modelType === 'office_desk') || PRODUCTS[1],
    PRODUCTS.find((p) => p.modelType === 'conference_table') || PRODUCTS[2],
    PRODUCTS.find((p) => p.modelType === 'executive_chair') || PRODUCTS[3],
  ];
  const activeShowcase = showcaseProducts[showcaseIdx] || PRODUCTS[0];
  const activeSwatch = activeShowcase.colors[showcaseSwatchIdx] || activeShowcase.colors[0];

  const homeBestsellers = PRODUCTS.filter((p) => p.domain === 'home' && p.isBestseller).slice(0, 2);
  const officeBestsellers = PRODUCTS.filter((p) => p.domain === 'office' && p.isBestseller).slice(0, 2);
  const bestsellers = [...homeBestsellers, ...officeBestsellers].slice(0, 4);

  const newArrivals = [
    ...PRODUCTS.filter((p) => p.domain === 'home' && p.isNewArrival).slice(0, 2),
    ...PRODUCTS.filter((p) => p.domain === 'office' && p.isNewArrival).slice(0, 2),
  ].slice(0, 4);

  const homeHighlights = HOME_CATEGORIES.slice(0, 5);
  const officeHighlights = OFFICE_CATEGORIES.filter((c) => c.slug !== 'office-furniture').slice(0, 4);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, showcaseRef);
    return () => ctx.revert();
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes('@')) {
      showToast('Enter a valid email address', undefined, 'error');
      return;
    }
    await api.subscribeNewsletter(newsletterEmail);
    setSubscribed(true);
    setNewsletterEmail('');
    showToast('Welcome to the Journal', 'You are subscribed to private atelier releases.', 'success');
  };

  return (
    <div ref={showcaseRef}>
      <SeoHead
        title="Elevate Your Space. Redefine Your Living."
        description="Discover exceptional luxury Home and Office furniture handcrafted in India with interactive 3D studio previews, bespoke materials, and nationwide white-glove delivery."
      />

      {/* 1. Cinematic Full-Bleed Dual-Domain Hero */}
      <section className="relative min-h-[82vh] max-h-[880px] flex items-end overflow-hidden bg-[#242321]">
        <SmartImage
          src={BRAND_IMAGES.heroLiving}
          alt="Aaranya Atelier luxury architectural residence"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#1A1815]/84 via-[#1A1815]/32 to-[#1A1815]/15" />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 pb-16 sm:pb-24 pt-28">
          <div className="max-w-3xl">
            <p className="hero-stagger text-xs tracking-[0.2em] uppercase text-[#EDE7DD] mb-4">
              Home & Executive Office · Bengaluru Atelier
            </p>
            <h1 className="hero-stagger font-serif text-[clamp(2.5rem,5.4vw,4.85rem)] leading-[1.04] font-normal text-[#FFFFFF]">
              Elevate Your Space. Redefine Your Living.
            </h1>
            <p className="hero-stagger text-sm sm:text-base text-[#EAE3D8] mt-5 max-w-xl leading-relaxed">
              Discover exceptional furniture designed for inspired living and sophisticated working.
            </p>
            <div className="hero-stagger flex flex-wrap items-center gap-4 mt-9">
              <Link
                to="/products?domain=home"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#FFFFFF] text-[#242321] hover:bg-[#EDE7DD] text-xs font-medium tracking-wide transition-colors"
              >
                Explore Home Collection
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/products?domain=office"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#B69A70] bg-[#242321]/75 text-[#FFFFFF] hover:bg-[#74543C] hover:border-[#74543C] text-xs font-medium tracking-wide transition-colors"
              >
                Explore Office Collection
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Home Furniture Showcase — Asymmetric Warm Ivory Editorial Layout */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#74543C] mb-2">Residential Architecture</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Home Furniture</h2>
          </div>
          <Link
            to="/products?domain=home"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242321] hover:text-[#74543C] border-b border-[#242321] pb-1 w-fit"
          >
            View All Home Pieces
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Large Left Anchor Story */}
          <Link
            to={`/category/${homeHighlights[0].slug}`}
            className="group lg:col-span-6 relative min-h-[380px] lg:min-h-[540px] bg-[#EDE7DD] overflow-hidden flex items-end"
          >
            <SmartImage
              src={homeHighlights[0].heroImage}
              alt={homeHighlights[0].name}
              objectPosition={homeHighlights[0].objectPosition}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1E1C19]/75 via-[#1E1C19]/15 to-transparent" />
            <div className="relative z-10 p-8 text-[#FFFFFF]">
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#EDE7DD]">Signature Living</p>
              <h3 className="font-serif text-4xl mt-1">{homeHighlights[0].name}</h3>
              <p className="text-xs text-[#E3DDD2] mt-2 max-w-md">{homeHighlights[0].description}</p>
            </div>
          </Link>

          {/* Right 2x2 Asymmetric Editorial Grid */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {homeHighlights.slice(1, 5).map((cat) => (
              <Link key={cat.slug} to={`/category/${cat.slug}`} className="group block">
                <div className="aspect-[4/3] bg-[#EDE7DD] overflow-hidden mb-3">
                  <SmartImage
                    src={cat.heroImage}
                    alt={cat.name}
                    objectPosition={cat.objectPosition}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-2xl text-[#242321] group-hover:text-[#74543C] transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-[#66615A] tabular-nums">{cat.itemCount}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Office Furniture Showcase — Contrasting Charcoal & Champagne Gold Architectural Layout */}
      <section className="bg-[#242321] text-[#F7F4EF] py-20 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#B69A70] mb-2">Executive Workspaces</p>
              <h2 className="font-serif text-3xl sm:text-5xl text-[#FFFFFF]">Office Furniture</h2>
            </div>
            <Link
              to="/products?domain=office"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#EDE7DD] hover:text-[#B69A70] border-b border-[#B69A70] pb-1 w-fit"
            >
              View All Office Pieces
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Editorial Executive Feature Strip */}
            <Link
              to="/category/executive-desks"
              className="group lg:col-span-5 flex flex-col justify-between bg-[#2D2B28] border border-[#3E3B35] p-8 sm:p-10"
            >
              <div className="space-y-4">
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#B69A70]">Contract & Private Studios</p>
                <h3 className="font-serif text-3xl sm:text-4xl text-[#FFFFFF] leading-tight">
                  Designed for Authority, Ergonomic Focus & Calm
                </h3>
                <p className="text-sm text-[#CAC2B5] leading-relaxed">
                  From fluted American walnut executive desks and 12-seater boardroom tables to sculptural leather ergonomic seating and travertine reception counters.
                </p>
              </div>
              <div className="mt-8 pt-6 border-t border-[#423E38] flex items-center justify-between text-xs text-[#EDE7DD]">
                <span>Explore Executive Suites</span>
                <ArrowRight className="w-4 h-4 text-[#B69A70] transition-transform group-hover:translate-x-1" />
              </div>
            </Link>

            {/* Right Wide Architectural Cards */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {officeHighlights.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/category/${cat.slug}`}
                  className="group relative aspect-[16/11] bg-[#2D2B28] overflow-hidden border border-[#3E3B35]"
                >
                  <SmartImage
                    src={cat.heroImage}
                    alt={cat.name}
                    objectPosition={cat.objectPosition}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#191815]/88 via-[#191815]/25 to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#B69A70]">{cat.groupLabel}</p>
                      <h3 className="font-serif text-2xl text-[#FFFFFF] mt-0.5">{cat.name}</h3>
                    </div>
                    <span className="text-xs text-[#D5CEC2] tabular-nums">{cat.itemCount}</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Furniture Collections */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#74543C] mb-2">Signature Series</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Featured Collections</h2>
          </div>
          <Link to="/products" className="text-xs font-medium underline underline-offset-4 hover:text-[#74543C]">
            Browse Entire Archive
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {COLLECTIONS.map((col) => (
            <Link key={col.slug} to={`/products?collection=${encodeURIComponent(col.name)}`} className="group block">
              <div className="aspect-[4/5] bg-[#EDE7DD] overflow-hidden mb-4">
                <SmartImage
                  src={col.image}
                  alt={col.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#74543C]">
                {col.domain === 'both' ? 'Home & Office' : col.domain === 'office' ? 'Office' : 'Home'} · {col.itemCount} pieces
              </p>
              <h3 className="font-serif text-2xl text-[#242321] mt-1 group-hover:text-[#74543C] transition-colors">
                {col.name}
              </h3>
              <p className="text-xs text-[#66615A] mt-1.5 leading-relaxed">{col.tagline}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Bestselling Products (Balanced Home + Office) */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-20 border-t border-[#DDD5C9]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#66615A] mb-2">Most Coveted · Home & Office</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Bestselling Icons</h2>
          </div>
          <Link to="/products?sort=popular" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242321] hover:text-[#74543C] border-b border-[#242321] pb-1 w-fit">
            Shop Bestsellers
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Lazy-Loaded Interactive 3D Furniture Showcase */}
      <section className="bg-[#EDE7DD] border-y border-[#DDD5C9] py-20 sm:py-24 my-10">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[#74543C] font-medium mb-2">Interactive 3D Studio</p>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#242321] leading-tight">
                  Examine Every Angle Before It Arrives
                </h2>
                <p className="text-sm text-[#5A544C] mt-4 leading-relaxed">
                  Orbit signature Home and Executive Office silhouettes in real-time 3D, compare timber and leather finishes, and inspect under gallery daylight or evening ambiance.
                </p>
              </div>

              <div className="space-y-1.5 border-t border-[#D6CCC0] pt-5">
                {showcaseProducts.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setShowcaseIdx(idx);
                      setShowcaseSwatchIdx(0);
                      setStudioActivated(true);
                    }}
                    className={`w-full flex items-center justify-between py-2.5 text-left border-b border-[#D6CCC0] transition-colors cursor-pointer ${
                      idx === showcaseIdx
                        ? 'text-[#242321] font-medium'
                        : 'text-[#66615A] hover:text-[#242321]'
                    }`}
                  >
                    <div>
                      <span className="font-serif text-xl block">{p.name}</span>
                      <span className="text-[11px] uppercase tracking-[0.12em] text-[#74543C]">
                        {p.domain === 'office' ? 'Office' : 'Home'}
                      </span>
                    </div>
                    <span className="text-xs tabular-nums">0{idx + 1}</span>
                  </button>
                ))}
              </div>

              <Link
                to={`/product/${activeShowcase.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#74543C] hover:bg-[#5E422E] text-[#FFFFFF] text-xs font-medium tracking-wide transition-colors"
              >
                Configure {activeShowcase.name.split(' ')[0]}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-8 border border-[#D6CCC0] bg-[#F7F4EF]">
              {studioActivated ? (
                <Suspense
                  fallback={
                    <div className="h-[440px] sm:h-[520px] flex flex-col items-center justify-center bg-[#F7F4EF]">
                      <div className="w-10 h-px bg-[#B69A70] mb-4" />
                      <p className="font-serif text-xl text-[#242321]">Initializing 3D Studio</p>
                    </div>
                  }
                >
                  <LazyFurniture3DViewer
                    modelType={activeShowcase.modelType}
                    modelUrl={activeShowcase.media?.model3D?.url}
                    modelFormat={activeShowcase.media?.model3D?.format || 'procedural'}
                    productName={activeShowcase.name}
                    upholsteryHex={activeSwatch?.upholsteryHex || activeSwatch?.hex}
                    woodHex={activeSwatch?.woodHex || '#5A3E2B'}
                    materialKind={activeShowcase.materials[0]?.type}
                    fallbackImage={activeShowcase.images[0]?.url}
                    heightClass="h-[440px] sm:h-[520px]"
                    defaultEnvironment={activeShowcase.domain === 'office' ? 'charcoal' : 'ivory'}
                    swatches={activeShowcase.colors}
                    activeSwatchId={activeSwatch?.id}
                    onSelectSwatch={(id) => {
                      const found = activeShowcase.colors.findIndex((c) => c.id === id);
                      if (found >= 0) setShowcaseSwatchIdx(found);
                    }}
                  />
                </Suspense>
              ) : (
                <div className="relative h-[440px] sm:h-[520px] overflow-hidden flex items-center justify-center">
                  <SmartImage
                    src={activeShowcase.images[0]?.url}
                    alt={activeShowcase.name}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-[#242321]/38" />
                  <button
                    type="button"
                    onClick={() => setStudioActivated(true)}
                    className="relative z-10 inline-flex items-center gap-2.5 px-7 py-4 bg-[#FFFFFF] text-[#242321] hover:bg-[#EDE7DD] text-xs font-medium tracking-wide transition-colors cursor-pointer"
                  >
                    <Box className="w-4 h-4 text-[#74543C]" />
                    Launch Interactive 3D Studio
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 7. New Arrivals */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#66615A] mb-2">Atelier Seasonal Release</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">New Arrivals</h2>
          </div>
          <Link to="/products?sort=newest" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#242321] hover:text-[#74543C] border-b border-[#242321] pb-1 w-fit">
            Explore New Releases
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 8. Shop by Room (Home) */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 border-t border-[#DDD5C9]">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.16em] text-[#74543C] mb-2">Residential Curation</p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Shop by Room</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ROOMS.map((room) => (
            <Link
              key={room.slug}
              to={`/products?domain=home&room=${room.slug}`}
              className="group relative aspect-[4/5] overflow-hidden bg-[#242321]"
            >
              <SmartImage
                src={room.image}
                alt={room.name}
                objectPosition={room.objectPosition}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/82 via-[#191613]/15 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#FFFFFF]">
                <h3 className="font-serif text-3xl">{room.name}</h3>
                <p className="text-xs text-[#E4DDD2] mt-1">{room.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 9. Shop by Workspace (Office) */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.16em] text-[#B69A70] mb-2">Commercial & Studio Curation</p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Shop by Workspace</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {WORKSPACES.map((ws) => (
            <Link
              key={ws.slug}
              to={`/products?domain=office&workspace=${ws.slug}`}
              className="group relative aspect-[16/11] overflow-hidden bg-[#242321]"
            >
              <SmartImage
                src={ws.image}
                alt={ws.name}
                objectPosition={ws.objectPosition}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/85 via-[#191613]/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-[#FFFFFF]">
                <h3 className="font-serif text-2xl">{ws.name}</h3>
                <p className="text-xs text-[#E4DDD2] mt-1">{ws.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 10. Craftsmanship & Material Showcase */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24 border-t border-[#DDD5C9]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 aspect-[4/3] bg-[#EDE7DD] overflow-hidden">
            <SmartImage
              src={BRAND_IMAGES.craftJoinery}
              alt="Master woodworker fitting mortise and tenon walnut joinery"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.16em] text-[#74543C]">Craftsmanship & Provenance</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321] leading-tight">
              Traditional Joinery. Zero Compromises.
            </h2>
            <p className="text-sm text-[#66615A] leading-relaxed max-w-xl">
              Every residential and executive piece begins as kiln-dried, FSC-certified solid timber seasoned to India’s coastal and dry-climate humidity bands. Master karigars hand-cut wedged mortise-and-tenon joints and finish every edge with zero-VOC plant oils.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#DDD5C9]">
              <div>
                <p className="font-serif text-3xl text-[#242321] tabular-nums">10 Yr</p>
                <p className="text-xs text-[#66615A] mt-1">Structural joinery warranty</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#242321] tabular-nums">100%</p>
                <p className="text-xs text-[#66615A] mt-1">Solid hardwood & stone</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#242321] tabular-nums">18+</p>
                <p className="text-xs text-[#66615A] mt-1">Indian cities white-glove</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 11. Customer Testimonials */}
      <section className="bg-[#EDE7DD] border-y border-[#DDD5C9] py-20 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          <div className="mb-12">
            <p className="text-xs uppercase tracking-[0.16em] text-[#74543C] mb-2">Patron Notes</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">In Residences & Executive Suites</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.id} className="flex flex-col justify-between pt-6 border-t border-[#CFC5B6]">
                <p className="font-serif text-xl sm:text-2xl text-[#242321] leading-relaxed italic">
                  “{t.quote}”
                </p>
                <footer className="mt-8">
                  <p className="text-sm font-medium text-[#242321]">{t.name}</p>
                  <p className="text-xs text-[#66615A] mt-0.5">
                    {t.role} · {t.city}
                  </p>
                  <p className="text-[11px] text-[#74543C] mt-1">{t.piece}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 12. Interior Inspiration & Visual Journal */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#66615A] mb-2">@aaranyaatelier</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Spaces & Inspiration</h2>
          </div>
          <Link to="/contact-us" className="text-xs text-[#66615A] hover:text-[#242321] underline underline-offset-4">
            Book a Private Showroom Visit
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { src: BRAND_IMAGES.heroLiving, alt: 'Sunlit courtyard living room', to: '/products?domain=home' },
            { src: BRAND_IMAGES.officeHero, alt: 'Executive walnut studio', to: '/products?domain=office' },
            { src: BRAND_IMAGES.diningTable, alt: 'Fluted teak dining pedestal', to: '/category/dining-tables' },
            { src: BRAND_IMAGES.officeConference, alt: 'Architectural boardroom table', to: '/category/conference-tables' },
            { src: BRAND_IMAGES.bedroomBed, alt: 'Floating walnut bedroom suite', to: '/category/beds' },
            { src: BRAND_IMAGES.officeReception, alt: 'Travertine reception desk', to: '/category/reception-desks' },
          ].map((item, idx) => (
            <Link key={idx} to={item.to} className="group aspect-square bg-[#EDE7DD] overflow-hidden">
              <SmartImage
                src={item.src}
                alt={item.alt}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* 13. Newsletter Subscription */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-8">
        <div className="bg-[#EDE7DD] px-6 sm:px-16 py-16 text-center">
          <p className="text-xs uppercase tracking-[0.16em] text-[#74543C] mb-2">Private Dispatches</p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#242321]">Receive Seasonal Editions</h2>
          <p className="text-sm text-[#4E4840] mt-3 max-w-md mx-auto">
            Occasional letters featuring new residential & executive office releases, trade previews, and architectural case studies.
          </p>

          {subscribed ? (
            <p className="mt-8 text-sm font-medium text-[#74543C]">
              Thank you. Your address has been added to our atelier dispatch list.
            </p>
          ) : (
            <form onSubmit={handleNewsletter} className="mt-8 max-w-md mx-auto flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 bg-[#FFFFFF] border border-[#D4CBBF] px-4 py-3 text-sm text-[#242321] placeholder:text-[#847C72] focus:border-[#74543C] focus:outline-none"
              />
              <button
                type="submit"
                className="px-7 py-3 bg-[#242321] hover:bg-[#74543C] text-[#FFFFFF] text-xs font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
