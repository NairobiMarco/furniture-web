import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LogOut, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { PRODUCTS } from '@/src/data/catalog';
import { api } from '@/src/services/api';
import { formatDate, formatINR } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { ProductCard } from '@/src/components/ui/ProductCard';

type AccountTab = 'overview' | 'profile' | 'addresses' | 'orders' | 'wishlist' | 'recent' | 'returns' | 'support';

export function AccountPage() {
  const navigate = useNavigate();
  const {
    customer,
    addresses,
    orders,
    wishlist,
    recentlyViewed,
    returnRequests,
    supportRequests,
    updateCustomerProfile,
    logoutCustomer,
    addAddress,
    deleteAddress,
    setDefaultAddress,
    addSupportRequest,
  } = useStore();

  const [tab, setTab] = useState<AccountTab>('overview');
  const [nameInput, setNameInput] = useState(customer?.name || '');
  const [emailInput, setEmailInput] = useState(customer?.email || '');

  const [addrForm, setAddrForm] = useState({
    fullName: customer?.name || '',
    mobile: customer?.phone || '',
    pinCode: '',
    houseNumber: '',
    street: '',
    area: '',
    city: '',
    state: '',
    addressType: 'Home' as const,
  });

  const [supportSubject, setSupportSubject] = useState('');
  const [supportMsg, setSupportMsg] = useState('');

  if (!customer) {
    return <Navigate to="/login" state={{ from: '/account' }} replace />;
  }

  const wishlistItems = wishlist
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const recentItems = recentlyViewed
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerProfile({ name: nameInput.trim() || customer.name, email: emailInput.trim() });
  };

  const handleAddAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrForm.pinCode || !addrForm.city) return;
    addAddress({ ...addrForm, isDefault: addresses.length === 0 });
    setAddrForm({ ...addrForm, pinCode: '', houseNumber: '', street: '', area: '', city: '', state: '' });
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supportSubject.trim() || !supportMsg.trim()) return;
    const req = await api.createSupportRequest({ subject: supportSubject.trim(), message: supportMsg.trim() });
    addSupportRequest(req);
    setSupportSubject('');
    setSupportMsg('');
  };

  const navItems: Array<[AccountTab, string]> = [
    ['overview', 'Profile Overview'],
    ['profile', 'Personal Information'],
    ['addresses', 'Saved Addresses'],
    ['orders', 'My Orders'],
    ['wishlist', 'Wishlist'],
    ['recent', 'Recently Viewed'],
    ['returns', 'Returns & Refunds'],
    ['support', 'Support Requests'],
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-20">
      <SeoHead title="My Account" description="Manage your Aaranya Atelier profile, saved addresses, orders, wishlist, and support requests." />
      <Breadcrumbs items={[{ label: 'My Account' }]} />

      <div className="flex flex-wrap items-end justify-between gap-4 pb-8 border-b border-[#DDD5C9]">
        <div>
          <p className="text-xs text-[#66615A]">{customer.phone}</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#252525] mt-1">Welcome, {customer.name}</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            logoutCustomer();
            navigate('/');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#D8CFC1] hover:border-[#8E4A38] hover:text-[#8E4A38] text-xs font-medium cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Logout
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-8">
        <aside className="lg:col-span-3">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`px-4 py-2.5 text-left text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  tab === key
                    ? 'bg-[#252525] text-[#F7F4EF] font-medium'
                    : 'text-[#4E4840] hover:bg-[#EAE3D8]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <div className="lg:col-span-9">
          {tab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="p-6 bg-[#FBF9F6] border border-[#DDD5C9]">
                <p className="text-xs text-[#66615A]">Orders</p>
                <p className="font-serif text-4xl mt-1 tabular-nums">{orders.length}</p>
                <button type="button" onClick={() => setTab('orders')} className="text-xs text-[#634633] underline mt-3 cursor-pointer">
                  View Orders
                </button>
              </div>
              <div className="p-6 bg-[#FBF9F6] border border-[#DDD5C9]">
                <p className="text-xs text-[#66615A]">Wishlist Pieces</p>
                <p className="font-serif text-4xl mt-1 tabular-nums">{wishlist.length}</p>
                <button type="button" onClick={() => setTab('wishlist')} className="text-xs text-[#634633] underline mt-3 cursor-pointer">
                  Manage Wishlist
                </button>
              </div>
              <div className="p-6 bg-[#FBF9F6] border border-[#DDD5C9]">
                <p className="text-xs text-[#66615A]">Saved Addresses</p>
                <p className="font-serif text-4xl mt-1 tabular-nums">{addresses.length}</p>
                <button type="button" onClick={() => setTab('addresses')} className="text-xs text-[#634633] underline mt-3 cursor-pointer">
                  Edit Addresses
                </button>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="max-w-lg space-y-5 bg-[#FBF9F6] border border-[#DDD5C9] p-6 sm:p-8">
              <h2 className="font-serif text-3xl">Personal Information</h2>
              <div>
                <label className="block text-xs text-[#66615A] mb-1.5">Full Name</label>
                <input
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#66615A] mb-1.5">Email Address (Optional)</label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="patron@domain.com"
                  className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#66615A] mb-1.5">Verified Mobile Number</label>
                <input value={customer.phone} disabled className="w-full bg-[#EAE3D8] border border-[#D8CFC1] px-4 py-2.5 text-sm text-[#66615A]" />
              </div>
              <button type="submit" className="px-7 py-3 bg-[#634633] text-[#F7F4EF] text-xs font-medium cursor-pointer">
                Save Changes
              </button>
            </form>
          )}

          {tab === 'addresses' && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {addresses.map((addr) => (
                  <div key={addr.id} className="p-5 bg-[#FBF9F6] border border-[#DDD5C9] flex flex-col justify-between">
                    <div>
                      <p className="text-xs text-[#634633] mb-1">{addr.addressType}{addr.isDefault ? ' · Default' : ''}</p>
                      <p className="font-medium text-sm">{addr.fullName}</p>
                      <p className="text-xs text-[#4E4840] mt-1 leading-relaxed">
                        {addr.houseNumber}, {addr.street}, {addr.area}, {addr.city}, {addr.state} – {addr.pinCode}
                      </p>
                      <p className="text-xs text-[#66615A] mt-1">{addr.mobile}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 mt-4 border-t border-[#E6DFD4] text-xs">
                      {!addr.isDefault ? (
                        <button type="button" onClick={() => setDefaultAddress(addr.id)} className="underline cursor-pointer">
                          Set default
                        </button>
                      ) : <span />}
                      <button type="button" onClick={() => deleteAddress(addr.id)} className="inline-flex items-center gap-1 text-[#8E4A38] cursor-pointer">
                        <Trash2 className="w-3.5 h-3.5" /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAddr} className="p-6 bg-[#FBF9F6] border border-[#DDD5C9] space-y-4">
                <h3 className="font-serif text-2xl">Add New Address</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <input required placeholder="Full name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required placeholder="Mobile" value={addrForm.mobile} onChange={(e) => setAddrForm({ ...addrForm, mobile: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required placeholder="House / Flat" value={addrForm.houseNumber} onChange={(e) => setAddrForm({ ...addrForm, houseNumber: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required placeholder="Street" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required placeholder="Area" value={addrForm.area} onChange={(e) => setAddrForm({ ...addrForm, area: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                  <input required maxLength={6} placeholder="PIN code" value={addrForm.pinCode} onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value.replace(/\D/g, '') })} className="bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2.5" />
                </div>
                <button type="submit" className="px-6 py-2.5 bg-[#252525] text-[#F7F4EF] text-xs font-medium cursor-pointer">
                  Save Address
                </button>
              </form>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <p className="text-sm text-[#66615A]">No orders placed yet. <Link to="/products" className="underline text-[#634633]">Browse collection</Link>.</p>
              ) : (
                orders.map((o) => (
                  <div key={o.id} className="p-5 bg-[#FBF9F6] border border-[#DDD5C9] flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="font-medium text-sm">{o.orderNumber}</p>
                      <p className="text-xs text-[#66615A]">{formatDate(o.createdAt)} · {o.status}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="tabular-nums font-medium">{formatINR(o.grandTotal)}</span>
                      <Link to={`/my-orders/${o.id}`} className="text-xs underline text-[#634633]">View</Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {wishlistItems.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
              {wishlistItems.length === 0 && <p className="text-sm text-[#66615A]">Your wishlist is empty.</p>}
            </div>
          )}

          {tab === 'recent' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentItems.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {tab === 'returns' && (
            <div className="space-y-4">
              <h2 className="font-serif text-3xl">Returns & Refunds</h2>
              {returnRequests.length === 0 ? (
                <p className="text-sm text-[#66615A]">No active return or refund requests.</p>
              ) : (
                returnRequests.map((r) => (
                  <div key={r.id} className="p-5 bg-[#FBF9F6] border border-[#DDD5C9] text-sm">
                    <p className="font-medium">{r.id} · Order {r.orderNumber}</p>
                    <p className="text-xs text-[#66615A] mt-1">{r.reason}</p>
                    <p className="text-xs text-[#634633] mt-2">Status: {r.status}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-8">
              <form onSubmit={handleSupportSubmit} className="p-6 bg-[#FBF9F6] border border-[#DDD5C9] space-y-4">
                <h2 className="font-serif text-3xl">New Support Request</h2>
                <input required placeholder="Subject (e.g. Custom dining table length)" value={supportSubject} onChange={(e) => setSupportSubject(e.target.value)} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] px-4 py-2.5 text-sm" />
                <textarea required rows={4} placeholder="How may our design concierge assist you?" value={supportMsg} onChange={(e) => setSupportMsg(e.target.value)} className="w-full bg-[#F7F4EF] border border-[#D8CFC1] p-4 text-sm" />
                <button type="submit" className="px-6 py-2.5 bg-[#634633] text-[#F7F4EF] text-xs font-medium cursor-pointer">
                  Submit Ticket
                </button>
              </form>

              <div className="space-y-3">
                {supportRequests.map((s) => (
                  <div key={s.id} className="p-4 border border-[#DDD5C9] bg-[#FBF9F6] text-sm">
                    <p className="font-medium">{s.subject} · <span className="text-xs text-[#634633]">{s.status}</span></p>
                    <p className="text-xs text-[#66615A] mt-1">{s.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
