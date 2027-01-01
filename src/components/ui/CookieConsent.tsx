import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'aaranya_cookie_consent';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(CONSENT_KEY)) return;
    } catch {
      return;
    }
    // Wait at least 11 seconds before surfacing privacy notice (no arrival popup)
    const timer = window.setTimeout(() => setVisible(true), 11000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const respond = (choice: 'accepted' | 'essential') => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
  };

  return (
    <div className="fixed bottom-4 left-4 z-40 max-w-sm bg-[#FBF9F6] border border-[#DDD5C9] p-4 shadow-sm no-print">
      <p className="text-xs text-[#252525] font-medium">Privacy & Local Storage</p>
      <p className="text-xs text-[#66615A] mt-1 leading-relaxed">
        We use essential browser storage to keep your bag, wishlist, and 3D preferences intact. Read our{' '}
        <Link to="/privacy-policy" className="underline hover:text-[#634633]">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          onClick={() => respond('accepted')}
          className="px-3.5 py-1.5 bg-[#252525] text-[#F7F4EF] text-[11px] font-medium hover:bg-[#634633] transition-colors cursor-pointer"
        >
          Accept All
        </button>
        <button
          type="button"
          onClick={() => respond('essential')}
          className="px-3.5 py-1.5 border border-[#D8CFC1] text-[#252525] text-[11px] font-medium hover:border-[#634633] transition-colors cursor-pointer"
        >
          Essential Only
        </button>
      </div>
    </div>
  );
}
