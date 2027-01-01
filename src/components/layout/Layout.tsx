import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Heart,
  Menu,
  MessageCircle,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '@/src/context/StoreContext';
import { BRAND_IMAGES, HOME_CATEGORIES, OFFICE_CATEGORIES } from '@/src/data/catalog';
import { Category } from '@/src/types';
import { CartDrawer } from '@/src/components/ui/CartDrawer';
import { QuickViewModal } from '@/src/components/ui/QuickViewModal';
import { ToastContainer } from '@/src/components/ui/ToastContainer';
import { CookieConsent } from '@/src/components/ui/CookieConsent';

const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_SUPPORT_NUMBER as string | undefined) || '918041289400';

function groupCategoriesByLabel(cats: Category[]): Array<{ label: string; items: Category[] }> {
  const map = new Map<string, Category[]>();
  cats.forEach((cat) => {
    const list = map.get(cat.groupLabel) || [];
    list.push(cat);
    map.set(cat.groupLabel, list);
  });
  return Array.from(map.entries()).map(([label, items]) => ({ label, items }));
}

export function Layout({ children }: { children: React.ReactNode }) {
  const {
    cartCount,
    wishlist,
    customer,
    setCartDrawerOpen,
    searchOverlayOpen,
    setSearchOverlayOpen,
    addSearchHistory,
  } = useStore();
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeMega, setActiveMega] = useState<'home' | 'office' | null>(null);
  const [quickQuery, setQuickQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const homeGroups = useMemo(() => groupCategoriesByLabel(HOME_CATEGORIES), []);
  const officeGroups = useMemo(
    () => groupCategoriesByLabel(OFFICE_CATEGORIES.filter((c) => c.slug !== 'office-furniture')),
    []
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
    setActiveMega(null);
    setSearchOverlayOpen(false);
  }, [location.pathname, location.search, setSearchOverlayOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim()) return;
    addSearchHistory(quickQuery.trim());
    setSearchOverlayOpen(false);
    navigate(`/search?q=${encodeURIComponent(quickQuery.trim())}`);
    setQuickQuery('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EF] text-[#242321]">
      {/* Slim Dismissible Announcement Bar */}
      {announcementVisible && (
        <div className="bg-[#242321] text-[#F7F4EF] text-[11px] sm:text-xs py-2 px-4 relative z-40">
          <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-2 text-center pr-6">
            <span>Complimentary white-glove delivery on Home & Office orders above ₹75,000</span>
            <span aria-hidden="true" className="hidden sm:inline text-[#B69A70]">·</span>
            <span className="hidden sm:inline text-[#EDE7DD]">Privilege code AARANYA10</span>
          </div>
          <button
            type="button"
            onClick={() => setAnnouncementVisible(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#CFC8BD] hover:text-white p-1 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sticky Luxury 3-Zone Header with Dual Home & Office Mega-Menus */}
      <header
        className={`sticky top-0 z-30 border-b transition-colors duration-200 ${
          scrolled
            ? 'bg-[#F7F4EF]/98 border-[#DDD5C9]'
            : 'bg-[#F7F4EF] border-[#E6DFD4]'
        }`}
        onMouseLeave={() => setActiveMega(null)}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-[#242321] cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>
            <Link
              to="/"
              className="font-serif text-xl sm:text-2xl font-medium tracking-[0.14em] uppercase text-[#242321] whitespace-nowrap shrink-0"
            >
              Aaranya
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            className="hidden lg:flex items-center gap-7 text-[13px] tracking-wide text-[#4E4840]"
            aria-label="Primary"
          >
            <div
              className="relative"
              onMouseEnter={() => setActiveMega('home')}
            >
              <button
                type="button"
                onClick={() => setActiveMega((v) => (v === 'home' ? null : 'home'))}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors cursor-pointer ${
                  activeMega === 'home'
                    ? 'text-[#242321] font-medium'
                    : 'hover:text-[#242321]'
                }`}
              >
                Home Furniture
                <ChevronDown className={`w-3.5 h-3.5 opacity-65 transition-transform ${activeMega === 'home' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <div
              className="relative"
              onMouseEnter={() => setActiveMega('office')}
            >
              <button
                type="button"
                onClick={() => setActiveMega((v) => (v === 'office' ? null : 'office'))}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-2 transition-colors cursor-pointer ${
                  activeMega === 'office'
                    ? 'text-[#242321] font-medium'
                    : 'hover:text-[#242321]'
                }`}
              >
                Office Furniture
                <ChevronDown className={`w-3.5 h-3.5 opacity-65 transition-transform ${activeMega === 'office' ? 'rotate-180' : ''}`} />
              </button>
            </div>

            <NavLink
              to="/products"
              onMouseEnter={() => setActiveMega(null)}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#242321] transition-colors ${
                  isActive ? 'text-[#242321] font-medium underline underline-offset-8 decoration-[#74543C]' : ''
                }`
              }
            >
              All Pieces
            </NavLink>

            <Link
              to="/products?collection=Monolith"
              onMouseEnter={() => setActiveMega(null)}
              className="whitespace-nowrap shrink-0 hover:text-[#242321] transition-colors"
            >
              Collections
            </Link>

            <NavLink
              to="/about-us"
              onMouseEnter={() => setActiveMega(null)}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#242321] transition-colors ${
                  isActive ? 'text-[#242321] font-medium underline underline-offset-8 decoration-[#74543C]' : ''
                }`
              }
            >
              Atelier
            </NavLink>

            <NavLink
              to="/contact-us"
              onMouseEnter={() => setActiveMega(null)}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#242321] transition-colors ${
                  isActive ? 'text-[#242321] font-medium underline underline-offset-8 decoration-[#74543C]' : ''
                }`
              }
            >
              Contact
            </NavLink>
          </nav>

          {/* Zone 3: Utility Icons */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOverlayOpen(true)}
              aria-label="Search furniture"
              className="p-1.5 text-[#242321] hover:text-[#74543C] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-1.5 text-[#242321] hover:text-[#74543C] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 text-[10px] font-medium bg-[#74543C] text-[#FFFFFF] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to={customer ? '/account' : '/login'}
              aria-label={customer ? 'My account' : 'Sign in'}
              className="p-1.5 text-[#242321] hover:text-[#74543C] transition-colors"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-1.5 p-1.5 text-[#242321] hover:text-[#74543C] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="text-xs font-medium tabular-nums hidden sm:inline">{cartCount}</span>
              {cartCount > 0 && (
                <span className="sm:hidden absolute -top-0.5 -right-0.5 text-[10px] font-medium bg-[#242321] text-[#F7F4EF] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Full-Width Dual Mega Menu Panel */}
        <AnimatePresence>
          {activeMega && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16 }}
              className={`hidden lg:block absolute left-0 right-0 top-full border-b shadow-sm z-40 ${
                activeMega === 'office'
                  ? 'bg-[#242321] border-[#3B3833] text-[#F7F4EF]'
                  : 'bg-[#FFFFFF] border-[#DDD5C9] text-[#242321]'
              }`}
            >
              <div className="max-w-[1440px] mx-auto px-8 py-10 grid grid-cols-12 gap-8">
                <div className="col-span-8 grid grid-cols-3 gap-x-8 gap-y-6">
                  {(activeMega === 'home' ? homeGroups : officeGroups).map((group) => (
                    <div key={group.label}>
                      <p
                        className={`text-[11px] uppercase tracking-[0.16em] mb-3 ${
                          activeMega === 'office' ? 'text-[#B69A70]' : 'text-[#74543C]'
                        }`}
                      >
                        {group.label}
                      </p>
                      <ul className="space-y-2">
                        {group.items.map((cat) => (
                          <li key={cat.slug}>
                            <Link
                              to={`/category/${cat.slug}`}
                              className={`flex items-center justify-between text-xs py-0.5 transition-colors ${
                                activeMega === 'office'
                                  ? 'text-[#E3DDD2] hover:text-[#B69A70]'
                                  : 'text-[#4E4840] hover:text-[#74543C]'
                              }`}
                            >
                              <span>{cat.name}</span>
                              <span className="tabular-nums opacity-55">{cat.itemCount}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <div className="col-span-3 pt-4 border-t border-current/15 flex items-center justify-between">
                    <Link
                      to={activeMega === 'home' ? '/products?domain=home' : '/products?domain=office'}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                        activeMega === 'office'
                          ? 'text-[#F7F4EF] hover:text-[#B69A70]'
                          : 'text-[#242321] hover:text-[#74543C]'
                      }`}
                    >
                      Explore All {activeMega === 'home' ? 'Home Furniture' : 'Office Furniture'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <span className="text-[11px] opacity-60">
                      {activeMega === 'home'
                        ? 'Handcrafted for serene living rooms, bedrooms & dining spaces'
                        : 'Architectural workstations, boardrooms & executive suites'}
                    </span>
                  </div>
                </div>

                <div className="col-span-4">
                  <Link
                    to={activeMega === 'home' ? '/products?domain=home' : '/products?domain=office'}
                    className="group block overflow-hidden"
                  >
                    <div className="aspect-[16/10] bg-[#EDE7DD] overflow-hidden mb-3">
                      <img
                        src={activeMega === 'home' ? BRAND_IMAGES.heroLiving : BRAND_IMAGES.officeHero}
                        alt={activeMega === 'home' ? 'Home sanctuary showcase' : 'Executive office showcase'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </div>
                    <p
                      className={`text-[11px] uppercase tracking-[0.16em] ${
                        activeMega === 'office' ? 'text-[#B69A70]' : 'text-[#74543C]'
                      }`}
                    >
                      {activeMega === 'home' ? 'Signature Residences' : 'Executive Architecture'}
                    </p>
                    <p className="font-serif text-2xl mt-1">
                      {activeMega === 'home'
                        ? 'Warm Ivory & Solid Walnut Living'
                        : 'Commanding Workspaces & Boardrooms'}
                    </p>
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Inline Expanding Search Bar */}
        <AnimatePresence>
          {searchOverlayOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-[#DDD5C9] bg-[#FFFFFF] overflow-hidden"
            >
              <form
                onSubmit={handleSearchSubmit}
                className="max-w-3xl mx-auto px-4 sm:px-8 py-4 flex items-center gap-3"
              >
                <Search className="w-4 h-4 text-[#66615A] shrink-0" />
                <input
                  autoFocus
                  type="text"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="Search sofas, executive desks, conference tables, beds, chairs..."
                  className="flex-1 bg-transparent text-sm text-[#242321] placeholder:text-[#8B847A] focus:outline-none py-1"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#242321] text-[#F7F4EF] text-xs font-medium hover:bg-[#74543C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOverlayOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-[#66615A] hover:text-[#242321] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="absolute inset-0 bg-[#1B1917]/55"
            />
            <motion.nav
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25 }}
              className="relative z-10 w-[86%] max-w-sm bg-[#F7F4EF] h-full flex flex-col p-6 overflow-y-auto"
              aria-label="Mobile menu"
            >
              <div className="flex items-center justify-between pb-5 border-b border-[#DDD5C9]">
                <span className="font-serif text-xl tracking-[0.14em] uppercase text-[#242321]">Aaranya</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="py-5 flex flex-col gap-3.5 font-serif text-2xl text-[#242321]">
                <Link to="/" className="hover:text-[#74543C]">Home</Link>
                <Link to="/products?domain=home" className="hover:text-[#74543C]">Home Furniture</Link>
                <Link to="/products?domain=office" className="hover:text-[#74543C]">Office Furniture</Link>
                <Link to="/products" className="hover:text-[#74543C]">Shop All</Link>
                <Link to="/about-us" className="hover:text-[#74543C]">About Atelier</Link>
                <Link to="/contact-us" className="hover:text-[#74543C]">Contact</Link>
              </div>

              <div className="py-4 border-t border-[#DDD5C9]">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#74543C] mb-3">Home Furniture</p>
                <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
                  {HOME_CATEGORIES.map((c) => (
                    <Link key={c.slug} to={`/category/${c.slug}`} className="text-[#4E4840] hover:text-[#74543C]">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="py-4 border-t border-[#DDD5C9]">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#B69A70] mb-3">Office Furniture</p>
                <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs">
                  {OFFICE_CATEGORIES.filter((c) => c.slug !== 'office-furniture').map((c) => (
                    <Link key={c.slug} to={`/category/${c.slug}`} className="text-[#4E4840] hover:text-[#74543C]">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="mt-auto pt-5 border-t border-[#DDD5C9] flex flex-col gap-3 text-sm">
                <Link to={customer ? '/account' : '/login'} className="py-2.5 text-center bg-[#74543C] text-[#FFFFFF] text-xs font-medium tracking-wide">
                  {customer ? `Account (${customer.name})` : 'Sign in with WhatsApp OTP'}
                </Link>
                <Link to="/my-orders" className="py-2.5 text-center border border-[#D8CFC1] text-xs font-medium">
                  Track Orders
                </Link>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Complete Luxury Dual-Domain Footer */}
      <footer className="bg-[#242321] text-[#EDE7DD] mt-20">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-[#3A3732]">
            <div className="md:col-span-4 space-y-4">
              <p className="font-serif text-3xl tracking-[0.14em] uppercase text-[#FFFFFF]">Aaranya</p>
              <p className="text-sm text-[#BFB7AA] leading-relaxed max-w-sm">
                Heirloom-grade Home and Office architectural furniture handcrafted in Bengaluru from seasoned American walnut, Burma teak, and honed travertine.
              </p>
              <div className="pt-2 text-xs text-[#D5CEC2] space-y-1">
                <p>14 Indiranagar 100 Feet Road, Bengaluru 560038</p>
                <p>+91 80 4128 9400 · concierge@aaranyaatelier.in</p>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#B69A70] mb-4">Home Furniture</h3>
              <ul className="space-y-2 text-xs text-[#BFB7AA]">
                <li><Link to="/category/sofas" className="hover:text-[#FFFFFF] transition-colors">Sofas & Sofa Sets</Link></li>
                <li><Link to="/category/beds" className="hover:text-[#FFFFFF] transition-colors">Beds & Wardrobes</Link></li>
                <li><Link to="/category/dining-tables" className="hover:text-[#FFFFFF] transition-colors">Dining Tables</Link></li>
                <li><Link to="/category/coffee-tables" className="hover:text-[#FFFFFF] transition-colors">Coffee Tables</Link></li>
                <li><Link to="/category/tv-units" className="hover:text-[#FFFFFF] transition-colors">TV Units & Storage</Link></li>
                <li><Link to="/category/home-decor" className="hover:text-[#FFFFFF] transition-colors">Home Decor</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#B69A70] mb-4">Office Furniture</h3>
              <ul className="space-y-2 text-xs text-[#BFB7AA]">
                <li><Link to="/category/executive-desks" className="hover:text-[#FFFFFF] transition-colors">Executive Desks</Link></li>
                <li><Link to="/category/ergonomic-chairs" className="hover:text-[#FFFFFF] transition-colors">Ergonomic Chairs</Link></li>
                <li><Link to="/category/conference-tables" className="hover:text-[#FFFFFF] transition-colors">Conference Tables</Link></li>
                <li><Link to="/category/workstations" className="hover:text-[#FFFFFF] transition-colors">Workstations</Link></li>
                <li><Link to="/category/reception-desks" className="hover:text-[#FFFFFF] transition-colors">Reception Desks</Link></li>
                <li><Link to="/category/office-storage" className="hover:text-[#FFFFFF] transition-colors">Office Storage</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#B69A70] mb-4">Client Care</h3>
              <ul className="space-y-2 text-xs text-[#BFB7AA]">
                <li><Link to="/account" className="hover:text-[#FFFFFF] transition-colors">My Account</Link></li>
                <li><Link to="/my-orders" className="hover:text-[#FFFFFF] transition-colors">My Orders & Tracking</Link></li>
                <li><Link to="/wishlist" className="hover:text-[#FFFFFF] transition-colors">Saved Wishlist</Link></li>
                <li><Link to="/faq" className="hover:text-[#FFFFFF] transition-colors">FAQs</Link></li>
                <li><Link to="/contact-us" className="hover:text-[#FFFFFF] transition-colors">Showroom & Contact</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2">
              <h3 className="font-sans text-[11px] uppercase tracking-[0.14em] text-[#B69A70] mb-4">Policies</h3>
              <ul className="space-y-2 text-xs text-[#BFB7AA]">
                <li><Link to="/terms-and-conditions" className="hover:text-[#FFFFFF] transition-colors">Terms & Conditions</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-[#FFFFFF] transition-colors">Privacy Policy</Link></li>
                <li><Link to="/shipping-policy" className="hover:text-[#FFFFFF] transition-colors">Shipping Policy</Link></li>
                <li><Link to="/return-and-refund-policy" className="hover:text-[#FFFFFF] transition-colors">Returns & Refunds</Link></li>
                <li><Link to="/cancellation-policy" className="hover:text-[#FFFFFF] transition-colors">Cancellation Policy</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9C9489]">
            <p>© {new Date().getFullYear()} Aaranya Atelier India Pvt. Ltd. All rights reserved.</p>
            <p>Payments secured via Razorpay · Mobile authentication via WhatsApp Business Platform</p>
          </div>
        </div>
      </footer>

      {/* Subtle WhatsApp Concierge Link */}
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Aaranya Atelier, I would like assistance with Home or Office furniture customization and delivery.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with concierge on WhatsApp"
        className="fixed bottom-5 left-5 z-30 w-11 h-11 bg-[#242321] hover:bg-[#74543C] text-[#F7F4EF] rounded-full flex items-center justify-center shadow-sm transition-colors no-print"
      >
        <MessageCircle className="w-5 h-5" strokeWidth={1.6} />
      </a>

      <CartDrawer />
      <QuickViewModal />
      <ToastContainer />
      <CookieConsent />
    </div>
  );
}
