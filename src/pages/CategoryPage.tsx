import { useParams } from 'react-router-dom';
import { CATEGORIES } from '@/src/data/catalog';
import { ProductsPage } from './ProductsPage';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { NotFoundPage } from './NotFoundPage';

export function CategoryPage() {
  const { slug } = useParams();
  const category = CATEGORIES.find((c) => c.slug === slug);

  if (!category) return <NotFoundPage />;

  const isOffice = category.domain === 'office';

  return (
    <div>
      <section className="relative h-[300px] sm:h-[360px] bg-[#242321] overflow-hidden flex items-end">
        <SmartImage
          src={category.heroImage}
          alt={category.name}
          objectPosition={category.objectPosition}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className={`absolute inset-0 ${
            isOffice
              ? 'bg-gradient-to-t from-[#161513]/88 via-[#161513]/42 to-transparent'
              : 'bg-gradient-to-t from-[#191613]/82 via-[#191613]/35 to-transparent'
          }`}
        />
        <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 pb-10 text-[#F7F4EF]">
          <p className={`text-xs tracking-[0.16em] uppercase mb-2 ${isOffice ? 'text-[#B69A70]' : 'text-[#EDE7DD]'}`}>
            {isOffice ? 'Office Furniture' : 'Home Furniture'} · {category.groupLabel}
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl text-[#FFFFFF]">{category.name}</h1>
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
