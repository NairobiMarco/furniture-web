import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Check,
  Heart,
  Image as ImageIcon,
  Maximize2,
  Minus,
  Plus,
  RotateCw,
  ShieldCheck,
  Star,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react';
import { PRODUCTS } from '@/src/data/catalog';
import { ViewingMode } from '@/src/types';
import { useStore } from '@/src/context/StoreContext';
import { estimateDeliveryByPin, formatDate, formatINR, getDiscountPercent } from '@/src/utils/format';
import { Breadcrumbs } from '@/src/components/ui/Breadcrumbs';
import { SeoHead } from '@/src/components/ui/SeoHead';
import { SmartImage } from '@/src/components/ui/SmartImage';
import { ProductCard } from '@/src/components/ui/ProductCard';
import { NotFoundPage } from './NotFoundPage';

const LazyFurniture3DViewer = lazy(() =>
  import('@/src/components/three/Furniture3DViewer').then((m) => ({
    default: m.Furniture3DViewer,
  }))
);

const LazyProduct360Viewer = lazy(() =>
  import('@/src/components/ui/Product360Viewer').then((m) => ({
    default: m.Product360Viewer,
  }))
);

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, toggleWishlist, isWishlisted, recentlyViewed, recordRecentlyViewed, showToast } = useStore();

  const product = useMemo(() => PRODUCTS.find((p) => p.slug === slug), [slug]);

  const [viewMode, setViewMode] = useState<ViewingMode>('images');
  const [imageIdx, setImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const [colorIdx, setColorIdx] = useState(0);
  const [materialIdx, setMaterialIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState<ReturnType<typeof estimateDeliveryByPin> | 'invalid' | null>(null);
  const [activeInfoTab, setActiveInfoTab] = useState<
    'specs' | 'dimensions' | 'craftsmanship' | 'care' | 'warranty' | 'shipping'
  >('specs');

  // Compute genuinely available viewing modes from product.media
  const availableModes = useMemo<ViewingMode[]>(() => {
    if (!product) return ['images'];
    const modes: ViewingMode[] = ['images'];
    const frames360 = product.media?.sequence360?.frames || [];
    const hasReal360 =
      Boolean(product.media?.availableModes?.includes('360')) && frames360.length >= 2;
    const hasReal3D =
      Boolean(product.media?.model3D) ||
      (Boolean(product.has3DModel) && Boolean(product.media?.availableModes?.includes('3d')));

    if (hasReal360) modes.push('360');
    if (hasReal3D) modes.push('3d');
    return modes;
  }, [product]);

  useEffect(() => {
    if (!product) return;
    setViewMode('images');
    setImageIdx(0);
    setColorIdx(0);
    setMaterialIdx(0);
    setSizeIdx(0);
    setQuantity(1);
    setPinResult(null);
    setActiveInfoTab('specs');
    recordRecentlyViewed(product.id);
  }, [product, recordRecentlyViewed]);

  if (!product) return <NotFoundPage />;

  const gallery = product.media?.gallery?.length ? product.media.gallery : product.images;
  const sequence360 = product.media?.sequence360;
  const model3D = product.media?.model3D;

  const selectedColor = product.colors[colorIdx] || product.colors[0];
  const selectedMaterial = product.materials[materialIdx] || product.materials[0];
  const selectedSize = product.sizes[sizeIdx] || product.sizes[0];
  const unitPrice =
    product.price +
    (selectedColor?.priceDelta || 0) +
    (selectedMaterial?.priceDelta || 0) +
    (selectedSize?.priceDelta || 0);
  const originalUnitPrice =
    product.originalPrice +
    (selectedColor?.priceDelta || 0) +
    (selectedMaterial?.priceDelta || 0) +
    (selectedSize?.priceDelta || 0);
  const discount = getDiscountPercent(originalUnitPrice, unitPrice);
  const wished = isWishlisted(product.id);

  const frequentlyBought = product.frequentlyBoughtWith
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const relatedProducts = PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.categorySlug === product.categorySlug || p.domain === product.domain)
  ).slice(0, 3);

  const recentProducts = recentlyViewed
    .filter((id) => id !== product.id)
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .slice(0, 3);

  const handlePinCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const res = estimateDeliveryByPin(pinCode);
    setPinResult(res || 'invalid');
  };

  const handleAdd = (buyNow = false) => {
    addToCart(product, {
      color: selectedColor,
      material: selectedMaterial,
      size: selectedSize,
      quantity,
      openDrawer: !buyNow,
    });
    if (buyNow) navigate('/checkout');
  };

  const handleViewerFallback = (label: string) => {
    showToast(`${label} unavailable`, 'Showing high-resolution studio photography instead.', 'default');
    setViewMode('images');
  };

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: { '@type': 'Brand', name: 'Aaranya Atelier' },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: unitPrice,
      availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: Math.max(product.reviewCount, 1),
    },
  };

  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-10 pb-24">
      <SeoHead title={product.name} description={product.shortDescription} structuredData={structuredData} />
      <Breadcrumbs
        items={[
          {
            label: product.domain === 'office' ? 'Office Furniture' : 'Home Furniture',
            to: `/products?domain=${product.domain}`,
          },
          { label: product.categoryName, to: `/category/${product.categorySlug}` },
          { label: product.name },
        ]}
      />

      {/* Primary Gallery / 360° / 3D + Contiguous Purchase Module */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          {/* Dynamic Viewing Mode Switcher — Only renders genuinely available modes */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DDD5C9] pb-3">
            <div className="inline-flex items-center gap-1 p-1 bg-[#EDE7DD]">
              {availableModes.includes('images') && (
                <button
                  type="button"
                  onClick={() => setViewMode('images')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === 'images' ? 'bg-[#FFFFFF] text-[#242321]' : 'text-[#66615A] hover:text-[#242321]'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Product Images ({gallery.length})
                </button>
              )}

              {availableModes.includes('360') && sequence360 && (
                <button
                  type="button"
                  onClick={() => setViewMode('360')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === '360' ? 'bg-[#242321] text-[#FFFFFF]' : 'text-[#66615A] hover:text-[#242321]'
                  }`}
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  360° View
                </button>
              )}

              {availableModes.includes('3d') && (
                <button
                  type="button"
                  onClick={() => setViewMode('3d')}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                    viewMode === '3d' ? 'bg-[#74543C] text-[#FFFFFF]' : 'text-[#66615A] hover:text-[#242321]'
                  }`}
                >
                  <Box className="w-3.5 h-3.5" />
                  Interactive 3D View
                </button>
              )}
            </div>

            {viewMode === 'images' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#DDD5C9] hover:border-[#74543C] cursor-pointer"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  {zoomed ? 'Reset' : 'Zoom'}
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Open full-screen image viewer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[#DDD5C9] hover:border-[#74543C] cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {viewMode === '3d' && availableModes.includes('3d') ? (
            <div className="border border-[#D8CFC1]">
              <Suspense
                fallback={
                  <div className="h-[460px] sm:h-[560px] bg-[#F7F4EF] flex flex-col items-center justify-center">
                    <div className="w-10 h-px bg-[#B69A70] mb-4" />
                    <p className="font-serif text-xl text-[#242321]">Loading 3D Studio</p>
                  </div>
                }
              >
                <LazyFurniture3DViewer
                  modelType={product.modelType}
                  modelUrl={model3D?.url}
                  modelFormat={model3D?.format || 'procedural'}
                  productName={product.name}
                  upholsteryHex={selectedColor.upholsteryHex || selectedColor.hex}
                  woodHex={selectedColor.woodHex || '#5A3E2B'}
                  materialKind={selectedMaterial.type}
                  fallbackImage={gallery[0]?.url}
                  heightClass="h-[460px] sm:h-[560px]"
                  defaultEnvironment={
                    model3D?.viewerBackground || (product.domain === 'office' ? 'charcoal' : 'ivory')
                  }
                  enablePan={model3D?.enablePan ?? true}
                  autoRotate={model3D?.autoRotate ?? false}
                  scale={model3D?.scale ?? 1}
                  initialCameraPosition={model3D?.initialCameraPosition}
                  swatches={product.colors}
                  activeSwatchId={selectedColor.id}
                  onSelectSwatch={(id) => {
                    const found = product.colors.findIndex((c) => c.id === id);
                    if (found >= 0) setColorIdx(found);
                  }}
                  onLoadError={() => handleViewerFallback('3D view')}
                />
              </Suspense>
            </div>
          ) : viewMode === '360' && availableModes.includes('360') && sequence360 ? (
            <div className="border border-[#D8CFC1]">
              <Suspense
                fallback={
                  <div className="h-[460px] sm:h-[560px] bg-[#F7F4EF] flex items-center justify-center">
                    <p className="font-serif text-xl text-[#242321]">Loading 360° Turntable</p>
                  </div>
                }
              >
                <LazyProduct360Viewer
                  frames={sequence360.frames}
                  productName={product.name}
                  initialFrame={sequence360.initialFrame}
                  dragSensitivity={sequence360.dragSensitivity}
                  heightClass="h-[460px] sm:h-[560px]"
                  onError={() => handleViewerFallback('360° sequence')}
                />
              </Suspense>
            </div>
          ) : (
            <div className="space-y-3">
              <div
                onClick={() => setZoomed((z) => !z)}
                className="relative aspect-[4/3] bg-[#EDE7DD] overflow-hidden cursor-zoom-in"
              >
                <SmartImage
                  src={gallery[imageIdx]?.url || gallery[0].url}
                  alt={`${product.name} – ${gallery[imageIdx]?.label || 'View'}`}
                  objectPosition={gallery[imageIdx]?.objectPosition}
                  loading="eager"
                  className={`w-full h-full object-cover transition-transform duration-500 ease-out ${
                    zoomed ? 'scale-150' : 'scale-100'
                  }`}
                />
                <span className="absolute bottom-3 left-3 text-[11px] bg-[#FFFFFF]/92 text-[#242321] px-2.5 py-1">
                  {gallery[imageIdx]?.label}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2.5">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img.label}-${idx}`}
                    type="button"
                    onClick={() => {
                      setImageIdx(idx);
                      setZoomed(false);
                    }}
                    className={`aspect-[4/3] bg-[#EDE7DD] overflow-hidden border transition-colors cursor-pointer ${
                      idx === imageIdx ? 'border-[#74543C]' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <SmartImage src={img.url} alt={img.label} objectPosition={img.objectPosition} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="lg:col-span-5 space-y-6">
          <div className="border-b border-[#DDD5C9] pb-6">
            <div className="flex items-center justify-between gap-4 text-xs text-[#66615A] mb-2">
              <span>
                <span className={product.domain === 'office' ? 'text-[#B69A70] font-medium' : 'text-[#74543C] font-medium'}>
                  {product.domain === 'office' ? 'Office' : 'Home'}
                </span>{' '}
                · {product.categoryName} · {product.collection} · <span className="tabular-nums">{product.sku}</span>
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[#242321]">
                <Star className="w-3.5 h-3.5 fill-[#B69A70] text-[#B69A70]" />
                {product.rating.toFixed(1)} ({product.reviewCount})
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl text-[#242321] leading-[1.08]">{product.name}</h1>
            <p className="text-sm text-[#66615A] mt-3 leading-relaxed">{product.description}</p>

            <div className="flex flex-wrap items-baseline gap-3 mt-5 tabular-nums">
              <span className="text-3xl font-medium text-[#242321]">{formatINR(unitPrice)}</span>
              {discount > 0 && (
                <>
                  <span className="text-base text-[#777777] line-through">{formatINR(originalUnitPrice)}</span>
                  <span className="text-xs font-medium text-[#74543C]">Save {discount}%</span>
                </>
              )}
            </div>
            <p className="text-[11px] text-[#777777] mt-1">
              Exclusive of {product.taxPercent}% GST · Calculated cleanly at cart & checkout
            </p>
          </div>

          {/* Color Selection */}
          <div>
            <p className="text-xs text-[#66615A] mb-2.5">
              Color / Tone: <span className="text-[#242321] font-medium">{selectedColor.name}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {product.colors.map((c, idx) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setColorIdx(idx)}
                  aria-label={`Select color ${c.name}`}
                  className={`w-9 h-9 rounded-full border transition-transform cursor-pointer ${
                    colorIdx === idx
                      ? 'ring-2 ring-offset-2 ring-[#74543C] scale-105 border-white'
                      : 'border-black/15 hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {/* Material Selection */}
          <div>
            <p className="text-xs text-[#66615A] mb-2.5">Material & Finish</p>
            <div className="grid grid-cols-1 gap-2">
              {product.materials.map((mat, idx) => (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setMaterialIdx(idx)}
                  className={`flex items-center justify-between px-4 py-3 text-left border transition-colors cursor-pointer ${
                    materialIdx === idx
                      ? 'border-[#74543C] bg-[#FFFFFF]'
                      : 'border-[#DDD5C9] hover:border-[#A89E91]'
                  }`}
                >
                  <div>
                    <p className="text-xs font-medium text-[#242321]">{mat.name}</p>
                    <p className="text-[11px] text-[#66615A]">{mat.finish}</p>
                  </div>
                  <span className="text-xs tabular-nums text-[#4E4840]">
                    {mat.priceDelta === 0
                      ? 'Included'
                      : mat.priceDelta > 0
                      ? `+${formatINR(mat.priceDelta)}`
                      : `−${formatINR(Math.abs(mat.priceDelta))}`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div>
            <p className="text-xs text-[#66615A] mb-2.5">Dimensions</p>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSizeIdx(idx)}
                  className={`px-4 py-2.5 text-xs border transition-colors text-left cursor-pointer ${
                    sizeIdx === idx
                      ? 'bg-[#242321] text-[#FFFFFF] border-[#242321]'
                      : 'border-[#D8CFC1] text-[#242321] hover:border-[#74543C]'
                  }`}
                >
                  <span className="block font-medium">{s.label}</span>
                  <span className={`block text-[10px] mt-0.5 tabular-nums ${sizeIdx === idx ? 'text-[#DCD4C8]' : 'text-[#66615A]'}`}>
                    {s.dimensions}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Availability */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="inline-flex items-center border border-[#D8CFC1] bg-[#FFFFFF]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-10 h-10 flex items-center justify-center hover:bg-[#EDE7DD] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-10 text-center text-sm tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stockCount || 10, q + 1))}
                aria-label="Increase quantity"
                className="w-10 h-10 flex items-center justify-center hover:bg-[#EDE7DD] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="text-right text-xs">
              <p className="text-[#4A5D4F] font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                {product.inStock ? `In Stock (${product.stockCount} slots)` : 'Made to Order'}
              </p>
              <p className="text-[#66615A] text-[11px]">Dispatch in {product.leadTimeWeeks}</p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col gap-3 pt-2">
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => handleAdd(false)}
                className="flex-1 py-4 bg-[#74543C] hover:bg-[#5E422E] text-[#FFFFFF] text-xs font-medium tracking-wide transition-colors cursor-pointer"
              >
                Add to Bag — {formatINR(unitPrice * quantity)}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className="w-13 border border-[#242321] hover:bg-[#EDE7DD] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${wished ? 'fill-[#74543C] text-[#74543C]' : ''}`} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="w-full py-3.5 border border-[#242321] text-[#242321] hover:bg-[#242321] hover:text-[#FFFFFF] text-xs font-medium tracking-wide transition-colors cursor-pointer"
            >
              Buy Now
            </button>
          </div>

          {/* Delivery PIN Code Checker */}
          <div className="bg-[#FFFFFF] border border-[#DDD5C9] p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#242321]">
              <Truck className="w-4 h-4 text-[#74543C]" />
              Check Delivery & White-Glove Installation
            </div>
            <form onSubmit={handlePinCheck} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN code (e.g. 560038)"
                className="flex-1 bg-[#F7F4EF] border border-[#D8CFC1] px-3 py-2 text-xs tabular-nums focus:border-[#74543C] focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-[#242321] text-[#FFFFFF] text-xs font-medium hover:bg-[#74543C] transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>
            {pinResult === 'invalid' && (
              <p className="text-xs text-[#8E4A38]">Please enter a valid 6-digit Indian PIN code.</p>
            )}
            {pinResult && pinResult !== 'invalid' && (
              <div className="text-xs text-[#4A5D4F] space-y-0.5">
                <p className="font-medium">
                  Serviceable in {pinResult.cityHint} · Est. arrival by {pinResult.estimatedDate}
                </p>
                <p className="text-[#66615A]">
                  {pinResult.shippingFee === 0
                    ? 'Complimentary white-glove delivery & assembly included.'
                    : `Insured white-glove freight: ${formatINR(pinResult.shippingFee)}`}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs text-[#66615A] pt-1">
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B69A70] shrink-0 mt-0.5" />
              <span>10-year structural solid hardwood joinery warranty</span>
            </div>
            <div className="flex items-start gap-2">
              <Box className="w-4 h-4 text-[#B69A70] shrink-0 mt-0.5" />
              <span>Complimentary finish swatches available on request</span>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications / Dimensions / Craftsmanship / Care / Warranty / Shipping Tabs */}
      <section className="mt-20 pt-10 border-t border-[#DDD5C9]">
        <div className="flex flex-wrap gap-6 border-b border-[#DDD5C9] mb-8">
          {(
            [
              ['specs', 'Specifications'],
              ['dimensions', 'Dimensions'],
              ['craftsmanship', 'Craftsmanship'],
              ['care', 'Care Instructions'],
              ['warranty', 'Warranty'],
              ['shipping', 'Shipping & Returns'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveInfoTab(key)}
              className={`pb-3 text-sm transition-colors border-b-2 -mb-px cursor-pointer ${
                activeInfoTab === key
                  ? 'border-[#74543C] text-[#242321] font-medium'
                  : 'border-transparent text-[#66615A] hover:text-[#242321]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="max-w-3xl">
          {activeInfoTab === 'specs' && (
            <dl className="divide-y divide-[#E6DFD4]">
              {Object.entries(product.specifications).map(([k, v]) => (
                <div key={k} className="py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                  <dt className="text-[#66615A]">{k}</dt>
                  <dd className="sm:col-span-2 text-[#242321]">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {activeInfoTab === 'dimensions' && (
            <dl className="divide-y divide-[#E6DFD4] text-sm">
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#66615A]">Overall Width</dt>
                <dd className="tabular-nums font-medium">{product.dimensions.widthCm} cm</dd>
              </div>
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#66615A]">Overall Depth</dt>
                <dd className="tabular-nums font-medium">{product.dimensions.depthCm} cm</dd>
              </div>
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#66615A]">Overall Height</dt>
                <dd className="tabular-nums font-medium">{product.dimensions.heightCm} cm</dd>
              </div>
              {product.dimensions.seatHeightCm && (
                <div className="py-3.5 flex justify-between">
                  <dt className="text-[#66615A]">Seat Height</dt>
                  <dd className="tabular-nums font-medium">{product.dimensions.seatHeightCm} cm</dd>
                </div>
              )}
              <div className="py-3.5 flex justify-between">
                <dt className="text-[#66615A]">Approximate Weight</dt>
                <dd className="tabular-nums font-medium">{product.dimensions.weightKg} kg</dd>
              </div>
            </dl>
          )}
          {activeInfoTab === 'craftsmanship' && (
            <p className="text-sm text-[#4E4840] leading-relaxed">
              {product.craftsmanship ||
                'Hand-built at our Bengaluru workshop using kiln-dried solid hardwood seasoned for Indian climate zones, wedged mortise-and-tenon joinery, hand-rubbed zero-VOC plant oils, and contract-grade upholstery tailored to order.'}
            </p>
          )}
          {activeInfoTab === 'care' && (
            <ul className="space-y-3 text-sm text-[#4E4840] list-disc pl-5 leading-relaxed">
              {product.careInstructions.map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          )}
          {activeInfoTab === 'warranty' && (
            <p className="text-sm text-[#4E4840] leading-relaxed">
              {product.warranty ||
                'Backed by Aaranya Atelier’s 10-year structural solid-hardwood joinery warranty covering frame integrity and craftsmanship defects across residential and executive commercial installations.'}
            </p>
          )}
          {activeInfoTab === 'shipping' && (
            <div className="space-y-3 text-sm text-[#4E4840] leading-relaxed">
              <p>
                Made-to-order pieces ship inside shock-isolated timber crates across India. Metro orders above ₹75,000 qualify for complimentary indoor placement, full carpenter assembly, and packaging removal.
              </p>
              <p>
                Review our full{' '}
                <Link to="/shipping-policy" className="underline text-[#74543C]">Shipping Policy</Link>{' '}
                and{' '}
                <Link to="/return-and-refund-policy" className="underline text-[#74543C]">Return & Refund Policy</Link>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mt-20 pt-10 border-t border-[#DDD5C9]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#242321]">Patron Reviews</h2>
            <p className="text-xs text-[#66615A] mt-1 tabular-nums">
              {product.rating.toFixed(1)} average from {product.reviewCount} verified owners
            </p>
          </div>
        </div>
        {product.reviews.length === 0 ? (
          <p className="text-sm text-[#66615A]">Be the first patron to review this newly released atelier piece.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {product.reviews.map((rev) => (
              <div key={rev.id} className="p-6 bg-[#FFFFFF] border border-[#E6DFD4]">
                <div className="flex items-center justify-between text-xs text-[#66615A] mb-3">
                  <span className="inline-flex items-center gap-0.5 text-[#B69A70]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-[#B69A70]" />
                    ))}
                  </span>
                  <span>{formatDate(rev.date)}</span>
                </div>
                <h3 className="font-serif text-xl text-[#242321]">{rev.title}</h3>
                <p className="text-sm text-[#4E4840] mt-2 leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-[#66615A] mt-4">
                  {rev.author} · {rev.location}
                  {rev.verifiedPurchase && ' · Verified Owner'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Frequently Bought Together */}
      {frequentlyBought.length > 0 && (
        <section className="mt-20 pt-10 border-t border-[#DDD5C9]">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mb-8">Frequently Paired With</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {frequentlyBought.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Related Products */}
      <section className="mt-20 pt-10 border-t border-[#DDD5C9]">
        <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mb-8">Related Silhouettes</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="mt-20 pt-10 border-t border-[#DDD5C9]">
          <h2 className="font-serif text-3xl sm:text-4xl text-[#242321] mb-8">Recently Viewed</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recentProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Fullscreen Image Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#141210]/95 flex flex-col items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close fullscreen gallery"
            className="absolute top-6 right-6 w-10 h-10 bg-[#242321] text-[#F7F4EF] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={gallery[imageIdx]?.url || gallery[0].url}
            alt={product.name}
            referrerPolicy="no-referrer"
            className="max-h-[82vh] max-w-[92vw] object-contain"
          />
          <p className="text-xs text-[#EDE7DD] mt-4">
            {product.name} · {gallery[imageIdx]?.label}
          </p>
        </div>
      )}
    </div>
  );
}
