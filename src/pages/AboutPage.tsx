import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_IMAGES } from '@/src/data/catalog';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';

export function AboutPage() {
  return (
    <div className="pb-20">
      <SeoHead
        title="About Us"
        description="Discover the story, craftsmanship, and architectural philosophy behind Aaranya Atelier."
      />

      <section className="relative h-[55vh] min-h-[380px] flex items-end bg-[#211E1B] overflow-hidden">
        <SmartImage src={BRAND_IMAGES.craftJoinery} alt="Aaranya Atelier Bengaluru workshop" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/82 via-[#191613]/30 to-transparent" />
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 pb-14 text-[#F7F4EF]">
          <p className="text-xs tracking-[0.18em] uppercase text-[#E8DED0] mb-3">Our Heritage</p>
          <h1 className="font-serif text-4xl sm:text-6xl max-w-3xl leading-[1.06]">
            Quiet Architecture, Shaped by Hand
          </h1>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-6 sm:px-10">
        <Breadcrumbs items={[{ label: 'About Us' }]} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 py-12 border-b border-[#DDD5C9]">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-3xl sm:text-5xl text-[#252525] leading-tight">
              A Response to Disposable Interiors
            </h2>
          </div>
          <div className="lg:col-span-7 space-y-5 text-sm sm:text-base text-[#4E4840] leading-relaxed">
            <p>
              Founded in Bengaluru, Aaranya Atelier exists for patrons and architects who believe furniture should deepen in character over decades rather than age out after a season. The name Aaranya—meaning forest—grounds every decision we make in honest timber stewardship.
            </p>
            <p>
              Each commission unites digital spatial precision with generational Indian woodworking. By pairing real-time 3D material previews with traditional mortise-and-tenon carpentry, we eliminate uncertainty while preserving the warmth of human touch.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 py-16 border-b border-[#DDD5C9]">
          <div>
            <p className="text-xs text-[#634633] mb-2">Mission</p>
            <h3 className="font-serif text-3xl text-[#252525]">Heirloom Indian Craft for Contemporary Living</h3>
            <p className="text-sm text-[#66615A] mt-3 leading-relaxed">
              To build serene, architecturally resolved furniture using sustainably seasoned solid hardwoods, natural linen, vegetable-tanned leather, and stone—delivered with white-glove care across India.
            </p>
          </div>
          <div>
            <p className="text-xs text-[#634633] mb-2">Vision</p>
            <h3 className="font-serif text-3xl text-[#252525]">International Design Rigor, Local Soul</h3>
            <p className="text-sm text-[#66615A] mt-3 leading-relaxed">
              To place Indian ateliers alongside the world’s most respected design houses, supporting master karigars with fair studio wages, modern tooling, and timeless design vocabulary.
            </p>
          </div>
        </div>

        {/* Why Choose Us */}
        <div className="py-16 border-b border-[#DDD5C9]">
          <h2 className="font-serif text-3xl sm:text-5xl text-[#252525] mb-10">Why Aaranya</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              ['01. Kiln-Seasoned Solid Wood', 'Every plank is moisture-calibrated for Indian monsoon and dry interiors to prevent warping.'],
              ['02. True-Scale 3D Previews', 'Rotate silhouettes and evaluate timber tones under daylight and evening gallery lighting.'],
              ['03. Zero-VOC Natural Oils', 'We avoid glossy polyurethane coats in favor of breathable hand-rubbed plant hardwax oils.'],
              ['04. 10-Year Joinery Guarantee', 'Our carpentry teams back every structural frame with a decade of artisan support.'],
            ].map(([title, copy]) => (
              <div key={title} className="pt-4 border-t border-[#CFC5B6]">
                <h3 className="font-serif text-2xl text-[#252525]">{title}</h3>
                <p className="text-xs text-[#66615A] mt-2 leading-relaxed">{copy}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Gallery */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[BRAND_IMAGES.heroLiving, BRAND_IMAGES.diningTable, BRAND_IMAGES.bedroomBed].map((img, i) => (
              <div key={i} className="aspect-[4/3] bg-[#EAE3D8] overflow-hidden">
                <SmartImage src={img} alt="Aaranya Atelier architectural residence" />
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/products" className="inline-flex items-center gap-2 px-8 py-3.5 bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide">
              Explore the Collection <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
