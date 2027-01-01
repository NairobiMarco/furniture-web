import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Crumb {
  label: string;
  to?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="py-5 text-xs text-[#66615A]">
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className="hover:text-[#252525] transition-colors">
            Home
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="flex items-center gap-1.5">
            <ChevronRight className="w-3 h-3 opacity-50" aria-hidden="true" />
            {item.to ? (
              <Link to={item.to} className="hover:text-[#252525] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#252525] font-medium truncate max-w-[240px]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
