import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '@/src/data/catalog';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [activeCat, setActiveCat] = useState('All');

  const categories = ['All', ...Array.from(new Set(FAQ_ITEMS.map((f) => f.category)))];
  const visible = activeCat === 'All' ? FAQ_ITEMS : FAQ_ITEMS.filter((f) => f.category === activeCat);

  return (
    <div className="max-w-4xl mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="Frequently Asked Questions" description="Answers regarding Aaranya Atelier furniture customization, white-glove delivery, payments, and warranties." />
      <Breadcrumbs items={[{ label: 'FAQ' }]} />

      <h1 className="font-serif text-4xl sm:text-6xl text-[#252525] pb-6 border-b border-[#DDD5C9]">
        Frequently Asked Questions
      </h1>

      <div className="flex flex-wrap gap-2 py-6">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setActiveCat(cat);
              setOpenIdx(0);
            }}
            className={`px-4 py-2 text-xs border transition-colors cursor-pointer ${
              activeCat === cat
                ? 'bg-[#252525] text-[#F7F4EF] border-[#252525]'
                : 'border-[#D8CFC1] text-[#4E4840] hover:border-[#634633]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="divide-y divide-[#DDD5C9] border-t border-b border-[#DDD5C9]">
        {visible.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q}>
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
                className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="font-serif text-xl sm:text-2xl text-[#252525]">{item.q}</span>
                <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <p className="pb-6 text-sm text-[#4E4840] leading-relaxed max-w-2xl">{item.a}</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
