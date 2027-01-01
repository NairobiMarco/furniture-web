import { useParams } from 'react-router-dom';
import { CATEGORIES } from '@/src/data/catalog';
import { ProductsPage } from './ProductsPage';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { NotFoundPage } from './NotFoundPage';

export function CategoryPage() {
  const { slug } = useParams();
  const category = CATEGORIES.find((c) => c.slug === slug);

  if (!category) return <NotFoundPage />;

  return (
    <div>
      <section className="relative h-[300px] sm:h-[360px] bg-[#211E1B] overflow-hidden flex items-end">
        <SmartImage
          src={category.heroImage}
          alt={category.name}
          objectPosition={category.objectPosition}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#191613]/82 via-[#191613]/35 to-transparent" />
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 pb-10 text-[#F7F4EF]">
          <p className="text-xs tracking-[0.16em] uppercase text-[#E8DED0] mb-2">Aaranya Department</p>
          <h1 className="font-serif text-4xl sm:text-6xl">{category.name}</h1>
          <p className="text-sm text-[#E4DDD2] mt-2 max-w-xl">{category.description}</p>
        </div>
      </section>

      <ProductsPage
        forcedCategorySlug={category.slug}
        headingOverride={category.name}
        descriptionOverride={category.description}
      />
    </div>
  );
}
