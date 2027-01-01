import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES, CATEGORIES, PRODUCTS, ROOMS, TESTIMONIALS } from '@/src/data/catalog';
import { ProductCard } from '@/src/components/ui/ProductCard';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { Furniture3DViewer } from '@/src/components/three/Furniture3DViewer';
import { api } from '@/src/services/api';
import { useStore } from '@/src/context/StoreContext';

gsap.registerPlugin(ScrollTrigger);

export function HomePage() {
  const { showToast } = useStore();
  const showcaseRef = useRef<HTMLDivElement>(null);
  const [showcaseIdx, setShowcaseIdx] = useState(0);
  const [showcaseSwatchIdx, setShowcaseSwatchIdx] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const showcaseProducts = [PRODUCTS[0], PRODUCTS[1], PRODUCTS[2], PRODUCTS[3]];
  const activeShowcase = showcaseProducts[showcaseIdx];
  const activeSwatch = activeShowcase.colors[showcaseSwatchIdx] || activeShowcase.colors[0];

  const bestsellers = PRODUCTS.filter((p) => p.isBestseller).slice(0, 3);
  const newArrivals = PRODUCTS.filter((p) => p.isNewArrival).slice(0, 3);
  const featured = PRODUCTS.filter((p) => p.isFeatured).slice(0, 3);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.12,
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
        title="Designed for Living. Crafted for Life."
        description="Explore luxury architectural furniture handcrafted in India with interactive 3D studio previews, bespoke materials, and nationwide white-glove delivery."
      />

      {/* 1. Cinematic Full-Bleed Hero */}
      <section className="relative min-h-[82vh] max-h-[880px] flex items-end overflow-hidden bg-[#211E1B]">
        <SmartImage
          src={BRAND_IMAGES.heroLiving}
          alt="Aaranya Atelier luxury architectural living room"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/82 via-[#191613]/30 to-[#191613]/15" />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-6 sm:px-10 pb-16 sm:pb-24 pt-28">
          <div className="max-w-3xl">
            <p className="hero-stagger text-xs tracking-[0.2em] uppercase text-[#E8DED0] mb-4">
              Bengaluru Atelier · Solid Hardwood & Stone
            </p>
            <h1 className="hero-stagger font-serif text-[clamp(2.5rem,5.4vw,4.75rem)] leading-[1.04] font-normal text-[#F7F4EF]">
              Designed for Living. Crafted for Life.
            </h1>
            <p className="hero-stagger text-sm sm:text-base text-[#E4DDD2] mt-5 max-w-xl leading-relaxed">
              Sculptural Indian furniture conceived in solid American walnut, seasoned Burma teak, and honed travertine—customizable in our live 3D studio.
            </p>
            <div className="hero-stagger flex flex-wrap items-center gap-4 mt-9">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#F7F4EF] text-[#252525] hover:bg-[#E8DED0] text-xs font-medium tracking-wide transition-colors"
              >
                Explore Collection
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/about-us"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-[#F7F4EF]/60 text-[#F7F4EF] hover:bg-[#F7F4EF]/10 text-xs font-medium tracking-wide transition-colors"
              >
                Discover Our Story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Furniture Categories */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs text-[#66615A] mb-2">Curated Departments</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">Explore by Category</h2>
          </div>
          <Link to="/products" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#252525] hover:text-[#634633] border-b border-[#252525] pb-1 w-fit">
            View All Pieces
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.slice(0, 4).map((cat) => (
            <Link key={cat.slug} to={`/category/${cat.slug}`} className="group block">
              <div className="aspect-[4/3] bg-[#EAE3D8] overflow-hidden mb-3.5">
                <SmartImage
                  src={cat.heroImage}
                  alt={cat.name}
                  objectPosition={cat.objectPosition}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-serif text-2xl text-[#252525] group-hover:text-[#634633] transition-colors">
                  {cat.name}
                </h3>
                <span className="text-xs text-[#66615A] tabular-nums">{cat.itemCount} designs</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Best-Selling Furniture Collection */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 sm:py-20 border-t border-[#DDD5C9]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs text-[#66615A] mb-2">Most Coveted</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">Bestselling Icons</h2>
          </div>
          <Link to="/products?sort=popular" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#252525] hover:text-[#634633] border-b border-[#252525] pb-1 w-fit">
            Shop Bestsellers
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 4. Interactive 3D Furniture Showcase */}
      <section className="bg-[#EFE9E0] border-y border-[#DDD5C9] py-20 sm:py-24 my-10">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 space-y-6">
              <div>
                <p className="text-xs text-[#634633] font-medium mb-2">Interactive 3D Studio</p>
                <h2 className="font-serif text-3xl sm:text-5xl text-[#252525] leading-tight">
                  Examine Every Angle Before It Arrives
                </h2>
                <p className="text-sm text-[#66615A] mt-4 leading-relaxed">
                  Rotate our signature silhouettes in real-time 360°, compare natural timber and Belgian bouclé finishes, and switch between gallery daylight and evening lighting.
                </p>
              </div>

              <div className="space-y-2 border-t border-[#D8CFC1] pt-5">
                {showcaseProducts.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setShowcaseIdx(idx);
                      setShowcaseSwatchIdx(0);
                    }}
                    className={`w-full flex items-center justify-between py-2.5 text-left border-b border-[#DDD5C9] transition-colors cursor-pointer ${
                      idx === showcaseIdx
                        ? 'text-[#252525] font-medium'
                        : 'text-[#66615A] hover:text-[#252525]'
                    }`}
                  >
                    <span className="font-serif text-xl">{p.name}</span>
                    <span className="text-xs tabular-nums">0{idx + 1}</span>
                  </button>
                ))}
              </div>

              <Link
                to={`/product/${activeShowcase.slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#634633] hover:bg-[#4A3324] text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors"
              >
                Configure {activeShowcase.name.split(' ')[0]}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="lg:col-span-8 border border-[#D8CFC1] bg-[#F4F0E9]">
              <Furniture3DViewer
                modelType={activeShowcase.modelType}
                productName={activeShowcase.name}
                upholsteryHex={activeSwatch?.upholsteryHex || activeSwatch?.hex}
                woodHex={activeSwatch?.woodHex || '#5A3E2B'}
                materialKind={activeShowcase.materials[0]?.type}
                fallbackImage={activeShowcase.images[0]?.url}
                heightClass="h-[440px] sm:h-[520px]"
                swatches={activeShowcase.colors}
                activeSwatchId={activeSwatch?.id}
                onSelectSwatch={(id) => {
                  const found = activeShowcase.colors.findIndex((c) => c.id === id);
                  if (found >= 0) setShowcaseSwatchIdx(found);
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs text-[#66615A] mb-2">Winter / Spring Atelier Release</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">New Arrivals</h2>
          </div>
          <Link to="/products?sort=newest" className="inline-flex items-center gap-1.5 text-xs font-medium text-[#252525] hover:text-[#634633] border-b border-[#252525] pb-1 w-fit">
            Explore New Releases
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {newArrivals.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 6. Editorial Split — Monolith Collection */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch bg-[#E8DED0]">
          <div className="lg:col-span-7 min-h-[360px]">
            <SmartImage
              src={BRAND_IMAGES.diningTable}
              alt="Monolith & Sutra dining room architectural collection"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 sm:p-14 flex flex-col justify-center">
            <p className="text-xs text-[#634633] mb-3">Editorial Monograph</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525] leading-tight">
              The Monolith & Sutra Series
            </h2>
            <p className="text-sm text-[#4E4840] mt-5 leading-relaxed">
              Rooted in the quiet geometry of South Indian courtyard architecture, each fluted pedestal and recessed walnut plinth balances monumental presence with effortless serenity.
            </p>
            <Link
              to="/products?collection=Sutra"
              className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide w-fit transition-colors"
            >
              View Editorial Collection
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. Shop by Room */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="mb-12">
          <p className="text-xs text-[#66615A] mb-2">Spatial Curation</p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">Shop by Room</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {ROOMS.map((room) => (
            <Link
              key={room.slug}
              to={`/products?room=${room.slug}`}
              className="group relative aspect-[16/10] overflow-hidden bg-[#252525]"
            >
              <SmartImage
                src={room.image}
                alt={room.name}
                objectPosition={room.objectPosition}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/80 via-[#191613]/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-[#F7F4EF]">
                <h3 className="font-serif text-3xl">{room.name}</h3>
                <p className="text-xs text-[#E4DDD2] mt-1">{room.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. Featured Highlights */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-14 border-t border-[#DDD5C9]">
        <div className="mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs text-[#66615A] mb-2">Atelier Selection</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">Featured Works</h2>
          </div>
          <Link to="/products" className="text-xs font-medium underline underline-offset-4 hover:text-[#634633]">
            Browse All 12 Designs
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 9. Brand Craftsmanship & Quality */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 aspect-[4/3] bg-[#EAE3D8] overflow-hidden">
            <SmartImage
              src={BRAND_IMAGES.craftJoinery}
              alt="Master woodworker fitting mortise and tenon walnut joinery"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs text-[#634633]">Craftsmanship & Provenance</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525] leading-tight">
              Traditional Joinery. Zero Compromises.
            </h2>
            <p className="text-sm text-[#66615A] leading-relaxed max-w-xl">
              Every frame begins as kiln-dried, FSC-certified solid timber seasoned to India’s coastal and dry-climate humidity bands. Master karigars hand-cut wedged mortise-and-tenon joints and finish every edge with zero-VOC plant oils.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#DDD5C9]">
              <div>
                <p className="font-serif text-3xl text-[#252525] tabular-nums">10 Yr</p>
                <p className="text-xs text-[#66615A] mt-1">Structural joinery warranty</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#252525] tabular-nums">100%</p>
                <p className="text-xs text-[#66615A] mt-1">Solid hardwood & stone</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-[#252525] tabular-nums">18+</p>
                <p className="text-xs text-[#66615A] mt-1">Indian cities white-glove</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Customer Testimonials */}
      <section className="bg-[#EFE9E0] border-y border-[#DDD5C9] py-20 sm:py-24">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
          <div className="mb-12">
            <p className="text-xs text-[#66615A] mb-2">Patron Notes</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">In Private Residences</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.id} className="flex flex-col justify-between pt-6 border-t border-[#CFC5B6]">
                <p className="font-serif text-xl sm:text-2xl text-[#252525] leading-relaxed italic">
                  “{t.quote}”
                </p>
                <footer className="mt-8">
                  <p className="text-sm font-medium text-[#252525]">{t.name}</p>
                  <p className="text-xs text-[#66615A] mt-0.5">
                    {t.role} · {t.city}
                  </p>
                  <p className="text-[11px] text-[#634633] mt-1">{t.piece}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Interior Inspiration & Visual Journal */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 py-20 sm:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#66615A] mb-2">@aaranyaatelier</p>
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">Living Journal</h2>
          </div>
          <Link to="/contact-us" className="text-xs text-[#66615A] hover:text-[#252525] underline underline-offset-4">
            Book a Private Showroom Visit
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { src: BRAND_IMAGES.heroLiving, alt: 'Sunlit courtyard living room', pos: 'center' },
            { src: BRAND_IMAGES.sofaBoucle, alt: 'Ivory boucle detail', pos: '30% 60%' },
            { src: BRAND_IMAGES.diningTable, alt: 'Fluted teak dining pedestal', pos: 'center' },
            { src: BRAND_IMAGES.loungeChair, alt: 'Cognac saddle leather lounge', pos: 'center' },
            { src: BRAND_IMAGES.bedroomBed, alt: 'Floating walnut bedroom suite', pos: 'center' },
            { src: BRAND_IMAGES.craftJoinery, alt: 'Walnut mortise and tenon joinery', pos: 'center' },
          ].map((item, idx) => (
            <Link key={idx} to="/products" className="group aspect-square bg-[#EAE3D8] overflow-hidden">
              <SmartImage
                src={item.src}
                alt={item.alt}
                objectPosition={item.pos}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>

      {/* 12. Newsletter Subscription */}
      <section className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-8">
        <div className="bg-[#E8DED0] px-6 sm:px-16 py-16 text-center">
          <p className="text-xs text-[#634633] mb-2">Private Dispatches</p>
          <h2 className="font-serif text-3xl sm:text-5xl text-[#252525]">Receive Seasonal Editions</h2>
          <p className="text-sm text-[#4E4840] mt-3 max-w-md mx-auto">
            Occasional letters featuring new solid-timber releases, trade previews, and architectural residence studies.
          </p>

          {subscribed ? (
            <p className="mt-8 text-sm font-medium text-[#634633]">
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
                className="flex-1 bg-[#F7F4EF] border border-[#D4CBBF] px-4 py-3 text-sm text-[#252525] placeholder:text-[#847C72] focus:border-[#634633] focus:outline-none"
              />
              <button
                type="submit"
                className="px-7 py-3 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide transition-colors whitespace-nowrap cursor-pointer"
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
