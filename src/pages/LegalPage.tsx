import { LEGAL_CONTENT } from '@/src/data/catalog';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { NotFoundPage } from './NotFoundPage';

export function LegalPage({ docKey }: { docKey: string }) {
  const doc = LEGAL_CONTENT[docKey];
  if (!doc) return <NotFoundPage />;

  return (
    <article className="max-w-3xl mx-auto px-6 sm:px-10 pb-24">
      <SeoHead title={doc.title} description={`${doc.title} for Aaranya Atelier India.`} />
      <Breadcrumbs items={[{ label: doc.title }]} />

      <header className="pb-8 border-b border-[#DDD5C9]">
        <p className="text-xs text-[#66615A]">Last updated: {doc.updated}</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-2">{doc.title}</h1>
      </header>

      <div className="py-10 space-y-10">
        {doc.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="font-serif text-2xl sm:text-3xl text-[#252525]">{section.heading}</h2>
            {section.body.map((p, i) => (
              <p key={i} className="text-sm sm:text-[15px] text-[#4E4840] leading-relaxed">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
