import { Link } from 'react-router-dom';
import { SeoHead } from '@/src/components/ui/SeoHead';

export function NotFoundPage() {
  return (
    <div className="max-w-2xl mx-auto px-6 py-28 text-center">
      <SeoHead title="Page Not Found" description="The requested Aaranya Atelier page could not be found." />
      <p className="text-xs tracking-[0.2em] uppercase text-[#634633] mb-3">404</p>
      <h1 className="font-serif text-5xl sm:text-6xl text-[#252525]">Room Not Found</h1>
      <p className="text-sm text-[#66615A] mt-4 max-w-md mx-auto">
        The piece or gallery you are looking for may have moved or been archived from our current edition.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="px-7 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium">
          Return Home
        </Link>
        <Link to="/products" className="px-7 py-3 border border-[#252525] text-xs font-medium">
          Browse Collection
        </Link>
      </div>
    </div>
  );
}
