import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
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
import { CATEGORIES } from '@/src/data/catalog';
import { CartDrawer } from '@/src/components/ui/CartDrawer';
import { QuickViewModal } from '@/src/components/ui/QuickViewModal';
import { ToastContainer } from '@/src/components/ui/ToastContainer';
import { CookieConsent } from '@/src/components/ui/CookieConsent';

const WHATSAPP_NUMBER =
  (import.meta.env.VITE_WHATSAPP_SUPPORT_NUMBER as string | undefined) || '918041289400';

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
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
    setMobileMenuOpen(false);
    setCategoriesOpen(false);
    setSearchOverlayOpen(false);
  }, [location.pathname, setSearchOverlayOpen]);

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
    <div className="min-h-screen flex flex-col bg-[#F7F4EF] text-[#252525]">
      {/* Slim Dismissible Announcement Bar */}
      {announcementVisible && (
        <div className="bg-[#252525] text-[#F7F4EF] text-[11px] sm:text-xs py-2 px-4 relative z-40">
          <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-2 text-center pr-6">
            <span>Complimentary white-glove delivery on orders above ₹75,000</span>
            <span aria-hidden="true" className="hidden sm:inline opacity-45">·</span>
            <span className="hidden sm:inline">Privilege code AARANYA10</span>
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

      {/* Sticky Luxury 3-Zone Header */}
      <header
        className={`sticky top-0 z-30 border-b transition-colors duration-200 ${
          scrolled
            ? 'bg-[#F7F4EF]/98 border-[#DDD5C9]'
            : 'bg-[#F7F4EF] border-[#E6DFD4]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-1.5 -ml-1.5 text-[#252525] cursor-pointer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>
            <Link
              to="/"
              className="font-serif text-xl sm:text-2xl font-medium tracking-[0.12em] uppercase text-[#252525] whitespace-nowrap shrink-0"
            >
              Aaranya
            </Link>
          </div>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-7 text-[13px] tracking-wide text-[#4E4840]" aria-label="Primary">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#252525] transition-colors ${
                  isActive ? 'text-[#252525] font-medium underline underline-offset-8 decoration-[#634633]' : ''
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/products"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#252525] transition-colors ${
                  isActive ? 'text-[#252525] font-medium underline underline-offset-8 decoration-[#634633]' : ''
                }`
              }
            >
              Shop
            </NavLink>

            <div
              className="relative"
              onMouseEnter={() => setCategoriesOpen(true)}
              onMouseLeave={() => setCategoriesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCategoriesOpen((v) => !v)}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 hover:text-[#252525] transition-colors cursor-pointer py-2"
              >
                Categories
                <ChevronDown className="w-3.5 h-3.5 opacity-65" />
              </button>

              <AnimatePresence>
                {categoriesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 top-full w-[520px] bg-[#FBF9F6] border border-[#DDD5C9] p-6 grid grid-cols-2 gap-x-8 gap-y-2.5 shadow-sm"
                  >
                    {CATEGORIES.map((cat) => (
                      <Link
                        key={cat.slug}
                        to={`/category/${cat.slug}`}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-transparent hover:border-[#DDD5C9] text-[#252525] hover:text-[#634633] transition-colors"
                      >
                        <span>{cat.name}</span>
                        <span className="text-[#8B847A] tabular-nums">{cat.itemCount}</span>
                      </Link>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/products?collection=Monolith"
              className="whitespace-nowrap shrink-0 hover:text-[#252525] transition-colors"
            >
              Collections
            </Link>
            <NavLink
              to="/about-us"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#252525] transition-colors ${
                  isActive ? 'text-[#252525] font-medium underline underline-offset-8 decoration-[#634633]' : ''
                }`
              }
            >
              About Us
            </NavLink>
            <NavLink
              to="/contact-us"
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 hover:text-[#252525] transition-colors ${
                  isActive ? 'text-[#252525] font-medium underline underline-offset-8 decoration-[#634633]' : ''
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
              className="p-1.5 text-[#252525] hover:text-[#634633] transition-colors cursor-pointer"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-1.5 text-[#252525] hover:text-[#634633] transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 text-[10px] font-medium bg-[#634633] text-[#F7F4EF] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full tabular-nums">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              to={customer ? '/account' : '/login'}
              aria-label={customer ? 'My account' : 'Sign in'}
              className="p-1.5 text-[#252525] hover:text-[#634633] transition-colors"
            >
              <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </Link>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping bag"
              className="relative inline-flex items-center gap-1.5 p-1.5 text-[#252525] hover:text-[#634633] transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="text-xs font-medium tabular-nums hidden sm:inline">{cartCount}</span>
              {cartCount > 0 && (
                <span className="sm:hidden absolute -top-0.5 -right-0.5 text-[10px] font-medium bg-[#252525] text-[#F7F4EF] min-w-[16px] h-4 px-1 flex items-center justify-center rounded-full tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Inline Expanding Search Bar */}
        <AnimatePresence>
          {searchOverlayOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-[#DDD5C9] bg-[#FBF9F6] overflow-hidden"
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
                  placeholder="Search sofas, dining tables, walnut beds, travertine..."
                  className="flex-1 bg-transparent text-sm text-[#252525] placeholder:text-[#8B847A] focus:outline-none py-1"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#252525] text-[#F7F4EF] text-xs font-medium hover:bg-[#634633] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => setSearchOverlayOpen(false)}
                  aria-label="Close search"
                  className="p-1.5 text-[#66615A] hover:text-[#252525] cursor-pointer"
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
              className="absolute inset-0 bg-[#1B1917]/50"
            />
            <motion.nav
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.25 }}
              className="relative z-10 w-[85%] max-w-sm bg-[#F7F4EF] h-full flex flex-col p-6 overflow-y-auto"
              aria-label="Mobile menu"
            >
              <div className="flex items-center justify-between pb-6 border-b border-[#DDD5C9]">
                <span className="font-serif text-xl tracking-[0.12em] uppercase">Aaranya</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="p-1.5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="py-6 flex flex-col gap-4 font-serif text-2xl">
                <Link to="/" className="hover:text-[#634633]">Home</Link>
                <Link to="/products" className="hover:text-[#634633]">Shop All</Link>
                <Link to="/search" className="hover:text-[#634633]">Search</Link>
                <Link to="/about-us" className="hover:text-[#634633]">About Us</Link>
                <Link to="/contact-us" className="hover:text-[#634633]">Contact Us</Link>
              </div>
              <div className="py-5 border-t border-[#DDD5C9]">
                <p className="text-xs text-[#66615A] mb-3">Categories</p>
                <div className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-sm">
                  {CATEGORIES.map((c) => (
                    <Link key={c.slug} to={`/category/${c.slug}`} className="text-[#4E4840] hover:text-[#634633]">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="mt-auto pt-6 border-t border-[#DDD5C9] flex flex-col gap-3 text-sm">
                <Link to={customer ? '/account' : '/login'} className="py-2.5 text-center bg-[#634633] text-[#F7F4EF] text-xs font-medium tracking-wide">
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

      {/* Complete Luxury Footer */}
      <footer className="bg-[#211E1B] text-[#E8E2D8] mt-20">
        <div className="max-w-[1440px] mx-auto px-6 sm:px-10 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#3A3530]">
            <div className="md:col-span-4 space-y-4">
              <p className="font-serif text-3xl tracking-[0.12em] uppercase text-[#F7F4EF]">Aaranya</p>
              <p className="text-sm text-[#B7AFA3] leading-relaxed max-w-sm">
                Heirloom-grade architectural furniture handcrafted in Bengaluru from seasoned American walnut, Burma teak, and unfilled travertine.
              </p>
              <div className="pt-2 text-xs text-[#CFC8BD] space-y-1">
                <p>14 Indiranagar 100 Feet Road, Bengaluru 560038</p>
                <p>+91 80 4128 9400 · concierge@aaranyaatelier.in</p>
              </div>
            </div>

            <div className="md:col-span-2">
              <h3 className="font-sans text-xs font-medium tracking-wide text-[#F7F4EF] mb-4">Collections</h3>
              <ul className="space-y-2.5 text-xs text-[#B7AFA3]">
                <li><Link to="/category/sofas" className="hover:text-[#F7F4EF] transition-colors">Sofas</Link></li>
                <li><Link to="/category/dining-tables" className="hover:text-[#F7F4EF] transition-colors">Dining Tables</Link></li>
                <li><Link to="/category/beds" className="hover:text-[#F7F4EF] transition-colors">Platform Beds</Link></li>
                <li><Link to="/category/chairs" className="hover:text-[#F7F4EF] transition-colors">Lounge Chairs</Link></li>
                <li><Link to="/category/office-furniture" className="hover:text-[#F7F4EF] transition-colors">Executive Study</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-sans text-xs font-medium tracking-wide text-[#F7F4EF] mb-4">Client Care</h3>
              <ul className="space-y-2.5 text-xs text-[#B7AFA3]">
                <li><Link to="/account" className="hover:text-[#F7F4EF] transition-colors">My Account</Link></li>
                <li><Link to="/my-orders" className="hover:text-[#F7F4EF] transition-colors">My Orders & Tracking</Link></li>
                <li><Link to="/wishlist" className="hover:text-[#F7F4EF] transition-colors">Saved Wishlist</Link></li>
                <li><Link to="/faq" className="hover:text-[#F7F4EF] transition-colors">Frequently Asked Questions</Link></li>
                <li><Link to="/contact-us" className="hover:text-[#F7F4EF] transition-colors">Showroom & Contact</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="font-sans text-xs font-medium tracking-wide text-[#F7F4EF] mb-4">Policies</h3>
              <ul className="space-y-2.5 text-xs text-[#B7AFA3]">
                <li><Link to="/terms-and-conditions" className="hover:text-[#F7F4EF] transition-colors">Terms & Conditions</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-[#F7F4EF] transition-colors">Privacy Policy</Link></li>
                <li><Link to="/shipping-policy" className="hover:text-[#F7F4EF] transition-colors">Shipping & White-Glove Delivery</Link></li>
                <li><Link to="/return-and-refund-policy" className="hover:text-[#F7F4EF] transition-colors">Return & Refund Policy</Link></li>
                <li><Link to="/cancellation-policy" className="hover:text-[#F7F4EF] transition-colors">Cancellation Policy</Link></li>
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
        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Hello Aaranya Atelier, I would like assistance with furniture customization and delivery.')}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with concierge on WhatsApp"
        className="fixed bottom-5 left-5 z-30 w-11 h-11 bg-[#252525] hover:bg-[#634633] text-[#F7F4EF] rounded-full flex items-center justify-center shadow-sm transition-colors no-print"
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
