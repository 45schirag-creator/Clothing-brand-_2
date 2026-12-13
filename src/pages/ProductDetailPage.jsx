import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  ChevronDown,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShieldCheck,
  Store,
  Truck,
  ZoomIn,
} from 'lucide-react';
import { SIZE_ORDER } from '../data/seedCatalog';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppUrl } from '../services/orderService';
import GarmentVisual from '../components/common/GarmentVisual';
import SizeFinderModal from '../components/pdp/SizeFinderModal';
import ReserveModal from '../components/pdp/ReserveModal';

const ACCORDION_KEYS = ['fabric', 'fit', 'delivery', 'exchange'];

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    products,
    brandConfig,
    wishlist,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) || null,
    [products, slug]
  );

  const [colorIdx, setColorIdx] = useState(0);
  const [activeView, setActiveView] = useState('front'); // 'front' | 'back' | 'fabric'
  const [selectedSize, setSelectedSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState('fabric');
  const [isSizeFinderOpen, setIsSizeFinderOpen] = useState(false);
  const [isReserveOpen, setIsReserveOpen] = useState(false);

  // Hover zoom coordinates updated directly on DOM ref (zero React re-renders)
  const zoomStageRef = useRef(null);
  const [isZooming, setIsZooming] = useState(false);

  // Sync URL color parameter & document title
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  useEffect(() => {
    if (!product) {
      document.title = `Not Found — ${brandConfig.brandName}`;
      return;
    }
    document.title = `${product.name} — ${brandConfig.brandName}`;
  }, [product?.name, brandConfig.brandName]);

  useEffect(() => {
    if (!product) return;
    const requestedColor = searchParams.get('color');
    let resolvedIdx = 0;
    if (requestedColor) {
      const idx = product.colorways.findIndex(
        (c) => c.name.toUpperCase() === requestedColor.toUpperCase()
      );
      if (idx >= 0) resolvedIdx = idx;
    }
    setColorIdx(resolvedIdx);

    // Pick first in-stock size on the resolved colorway
    const activeCw = product.colorways[resolvedIdx] || product.colorways[0];
    const firstInStock = SIZE_ORDER.find((s) => (activeCw?.stock?.[s] ?? 0) > 0);
    if (firstInStock) setSelectedSize(firstInStock);
    setActiveView('front');
    setQty(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, searchParams]);

  if (!product) {
    return (
      <div className="min-h-[80dvh] pt-28 pb-16 px-6 flex flex-col items-center justify-center text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted">404 / PIECE NOT FOUND</p>
        <h1 className="font-display font-bold text-2xl uppercase mt-2">
          THIS DROP IS NO LONGER ON THE RACK
        </h1>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-ink text-studio font-mono text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
          <span>BACK TO VIRTUAL RACK</span>
        </Link>
      </div>
    );
  }

  const activeColorway = product.colorways[colorIdx] || product.colorways[0];
  const hasBackView = Boolean(activeColorway.backImage);
  const currentStock = activeColorway.stock?.[selectedSize] ?? 0;
  const isOutOfStock = currentStock <= 0;
  const isSaved = wishlist.includes(product.id);
  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  // Only render tabs that have genuine studio visuals (Front, Back if present, Zoomed Fabric Crop)
  const galleryTabs = [
    { id: 'front', label: 'FRONT VIEW' },
    ...(hasBackView ? [{ id: 'back', label: 'BACK VIEW' }] : []),
    { id: 'fabric', label: 'FABRIC MACRO' },
  ];

  const effectiveGalleryTab =
    activeView === 'back' && !hasBackView ? 'front' : activeView;

  const activeSrc =
    effectiveGalleryTab === 'back' ? activeColorway.backImage : activeColorway.frontImage;

  const handleMouseMove = (e) => {
    if (effectiveGalleryTab === 'fabric' || !zoomStageRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    zoomStageRef.current.style.transformOrigin = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  };

  const handleAddToBag = (openDrawerAfter = false) => {
    if (isOutOfStock) {
      showToast(`Size ${selectedSize} is sold out — tap Notify on WhatsApp`);
      return;
    }
    const safeQty = Math.max(1, Math.min(qty, currentStock));
    addToCart(product, activeColorway, selectedSize, safeQty);
    if (openDrawerAfter) setIsCartOpen(true);
  };

  const whatsappInquiryUrl = buildWhatsAppUrl(
    brandConfig.whatsappNumber,
    `Hi ${brandConfig.brandName}! I have a question about:\n• *${product.name}* (${product.sku})\n• Color: ${activeColorway.name}\n• Size: ${selectedSize}\n• Price: ₹${product.price.toLocaleString('en-IN')}`
  );

  const whatsappNotifyUrl = buildWhatsAppUrl(
    brandConfig.whatsappNumber,
    `Hi ${brandConfig.brandName}! Please notify me when *${product.name}* (${activeColorway.name}, Size ${selectedSize}, SKU ${product.sku}) is restocked.`
  );

  const whatsappShareUrl = buildWhatsAppUrl(
    '',
    `Check out *${product.name}* at ${brandConfig.brandName} for ₹${product.price.toLocaleString('en-IN')} (${product.fabric.split(',')[0]}): ${window.location.href}`
  );

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${product.name} — ${brandConfig.brandName}`,
          text: `${product.name} (₹${product.price.toLocaleString('en-IN')})`,
          url: window.location.href,
        });
        return;
      } catch {
        // Fallback to WhatsApp share
      }
    }
    window.open(whatsappShareUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <main className="min-h-screen pt-16 pb-24 md:pb-16 bg-studio">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 border-b border-hairline">
        {/* LEFT COLUMN: STUDIO VISUAL GALLERY */}
        <div className="lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] flex flex-col justify-between bg-[#EEEEEA] border-b lg:border-b-0 lg:border-r border-hairline p-4 sm:p-8">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink hover:opacity-65"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
              <span>BACK TO RACK</span>
            </button>

            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted">
              <ZoomIn className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">
                {effectiveGalleryTab === 'fabric'
                  ? 'HIGH-RES TEXTILE MACRO'
                  : 'HOVER PHOTO TO ZOOM'}
              </span>
            </span>
          </div>

          {/* Main Image Stage */}
          <div
            onMouseMove={handleMouseMove}
            onMouseEnter={() => setIsZooming(true)}
            onMouseLeave={() => setIsZooming(false)}
            className="relative flex-1 my-4 min-h-[360px] sm:min-h-[460px] flex items-center justify-center overflow-hidden cursor-crosshair"
          >
            <div
              ref={zoomStageRef}
              className="w-full h-full max-h-[540px] flex items-center justify-center transition-transform duration-150 ease-out will-change-transform"
              style={
                effectiveGalleryTab === 'fabric'
                  ? {
                      transform: 'scale(2.35)',
                      transformOrigin: '50% 48%',
                    }
                  : isZooming
                    ? {
                        transform: 'scale(1.85)',
                      }
                    : { transform: 'scale(1)', transformOrigin: '50% 50%' }
              }
            >
              <GarmentVisual
                src={activeSrc}
                alt={`${product.name} - ${activeColorway.name} (${effectiveGalleryTab})`}
                cssFilter={activeColorway.cssFilter}
                silhouette={product.silhouette}
                colorHex={activeColorway.hex}
                className="w-full h-full max-h-[520px]"
              />
            </div>

            {effectiveGalleryTab === 'fabric' && (
              <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-4 sm:bottom-4 p-3 bg-white/[0.96] border border-hairline max-w-xs">
                <p className="font-mono text-[10px] uppercase tracking-widest text-muted">
                  TEXTILE SPECIFICATION
                </p>
                <p className="font-mono text-xs font-semibold text-ink mt-0.5">
                  {product.fabric}
                </p>
              </div>
            )}
          </div>

          {/* Genuine Visual Tabs / Thumbnails */}
          <div className="flex items-center justify-center gap-2 sm:gap-3 pt-2">
            {galleryTabs.map((tab) => {
              const isActive = effectiveGalleryTab === tab.id;
              const thumbSrc =
                tab.id === 'back' ? activeColorway.backImage : activeColorway.frontImage;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 border text-left transition-all ${
                    isActive
                      ? 'border-ink bg-white shadow-sm'
                      : 'border-hairline bg-white/55 hover:border-ink/40'
                  }`}
                >
                  <div className="w-8 h-10 overflow-hidden bg-studio shrink-0 flex items-center justify-center">
                    <GarmentVisual
                      src={thumbSrc}
                      alt={tab.label}
                      cssFilter={activeColorway.cssFilter}
                      silhouette={product.silhouette}
                      colorHex={activeColorway.hex}
                      className={`w-full h-full ${tab.id === 'fabric' ? 'scale-[2.2]' : ''}`}
                    />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-ink">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: CONVERSION ENGINE */}
        <div className="p-5 sm:p-8 lg:p-12 xl:p-14 flex flex-col justify-between space-y-8">
          <div className="space-y-6">
            {/* Breadcrumb + SKU + Share/Save */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                <Link to="/" className="hover:text-ink">
                  HOME
                </Link>{' '}
                / <span>{product.category.toUpperCase()}</span> /{' '}
                <span className="text-ink">{product.sku}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-hairline bg-white hover:border-ink font-mono text-[10px] uppercase tracking-widest text-ink transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>SHARE</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[10px] uppercase tracking-widest transition-colors ${
                    isSaved
                      ? 'border-ink bg-ink text-studio'
                      : 'border-hairline bg-white text-ink hover:border-ink'
                  }`}
                >
                  <Heart
                    className="w-3.5 h-3.5"
                    strokeWidth={1.5}
                    fill={isSaved ? 'currentColor' : 'none'}
                  />
                  <span>{isSaved ? 'SAVED' : 'SAVE'}</span>
                </button>
              </div>
            </div>

            {/* Product Title & Price */}
            <div>
              {product.isNewDrop && (
                <span
                  className="inline-block px-2 py-0.5 mb-2.5 text-[10px] font-mono font-bold uppercase tracking-widest text-ink"
                  style={{ backgroundColor: brandConfig.accentColor }}
                >
                  NEW SEASON DROP
                </span>
              )}
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl uppercase tracking-[0.04em] text-ink leading-tight">
                {product.name}
              </h1>

              <div className="mt-3 flex items-baseline gap-3 flex-wrap">
                <span className="font-mono font-bold text-2xl text-ink">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.mrp > product.price && (
                  <>
                    <span className="font-mono text-sm text-muted line-through">
                      ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                    <span className="px-2 py-0.5 bg-ink text-accent font-mono text-[10px] font-bold uppercase tracking-wider">
                      {discountPct}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="font-mono text-[11px] text-muted mt-1">
                Inclusive of all taxes • {product.fit}
              </p>
            </div>

            <p className="text-sm text-ink/80 leading-relaxed">{product.description}</p>

            {/* Colorway Selector */}
            <div className="space-y-2.5 pt-2 border-t border-hairline">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                  COLORWAY: <strong className="text-ink">{activeColorway.name}</strong>
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colorways.map((cw, idx) => {
                  const active = idx === colorIdx;
                  return (
                    <button
                      key={cw.name}
                      type="button"
                      onClick={() => {
                        setColorIdx(idx);
                        const nextStock = cw.stock?.[selectedSize] ?? 0;
                        if (nextStock > 0) setQty((q) => Math.min(q, nextStock));
                      }}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 border font-mono text-xs uppercase tracking-wider transition-all ${
                        active
                          ? 'border-ink bg-ink text-studio'
                          : 'border-hairline bg-white text-ink hover:border-ink/50'
                      }`}
                    >
                      <span
                        className="w-3 h-3 rounded-full border border-black/20"
                        style={{ backgroundColor: cw.hex }}
                      />
                      <span>{cw.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector + Find My Size */}
            <div className="space-y-3 pt-2 border-t border-hairline">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                  SELECT SIZE: <strong className="text-ink">{selectedSize}</strong>
                </span>

                <button
                  type="button"
                  onClick={() => setIsSizeFinderOpen(true)}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-ink underline underline-offset-4 hover:opacity-65"
                >
                  <Ruler className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>FIND MY SIZE</span>
                </button>
              </div>

              <div className="grid grid-cols-6 gap-2">
                {SIZE_ORDER.map((size) => {
                  const count = activeColorway.stock?.[size] ?? 0;
                  const soldOut = count <= 0;
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        setSelectedSize(size);
                        if (count > 0) setQty((q) => Math.min(q, count));
                      }}
                      className={`relative py-3 border font-mono text-xs uppercase tracking-wider transition-all ${
                        active
                          ? 'border-ink bg-ink text-studio font-bold'
                          : soldOut
                            ? 'border-hairline bg-white/50 text-muted/60 line-through hover:border-ink/40'
                            : 'border-hairline bg-white text-ink hover:border-ink'
                      }`}
                    >
                      {size}
                      {count > 0 && count <= 2 && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Real-time Stock Urgency or Out-of-Stock Notify */}
              {isOutOfStock ? (
                <div className="p-3 bg-white border border-hairline flex items-center justify-between gap-3 flex-wrap">
                  <span className="font-mono text-xs text-rose-700">
                    Size {selectedSize} in {activeColorway.name} is currently out of stock.
                  </span>
                  <a
                    href={whatsappNotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink text-studio font-mono text-[10px] uppercase tracking-widest"
                  >
                    <Bell className="w-3 h-3" strokeWidth={1.5} />
                    <span>NOTIFY ME ON WHATSAPP</span>
                  </a>
                </div>
              ) : currentStock <= 2 ? (
                <p className="font-mono text-xs text-amber-700 font-medium">
                  ● Low Stock Alert: Only {currentStock} left in Size {selectedSize}
                </p>
              ) : (
                <p className="font-mono text-xs text-emerald-700">
                  ● In Stock ({currentStock} available) — Ready for immediate dispatch or 1-hr store pickup
                </p>
              )}
            </div>

            {/* Quantity + Primary CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-stretch gap-3">
                <div className="inline-flex items-center border border-ink bg-white">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-3 text-ink hover:bg-studio"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                  <span className="w-10 text-center font-mono text-xs font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, currentStock), q + 1))}
                    className="px-3.5 py-3 text-ink hover:bg-studio"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleAddToBag(false)}
                  disabled={isOutOfStock}
                  className="flex-1 py-3.5 border border-ink bg-white text-ink hover:bg-studio disabled:opacity-45 font-mono text-xs font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  ADD TO BAG
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleAddToBag(true)}
                disabled={isOutOfStock}
                className="w-full py-4 bg-ink text-studio hover:opacity-90 disabled:opacity-45 font-mono text-xs font-semibold uppercase tracking-[0.18em] transition-opacity"
              >
                BUY IT NOW — ₹{(product.price * qty).toLocaleString('en-IN')}
              </button>

              {/* Local Shop Super-Feature: Reserve to Try in Store */}
              <div className="p-4 border border-hairline bg-white space-y-2.5">
                <div className="flex items-start gap-3">
                  <Store className="w-4 h-4 text-ink shrink-0 mt-0.5" strokeWidth={1.5} />
                  <div>
                    <p className="font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                      RESERVE TO TRY IN STORE (FREE)
                    </p>
                    <p className="text-xs text-muted mt-0.5">
                      Not sure about the fit? Hold this piece at our store for 24 hours—no
                      advance payment.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsReserveOpen(true)}
                  className="w-full py-2.5 border border-ink/40 hover:border-ink bg-studio font-mono text-[11px] uppercase tracking-[0.14em] text-ink transition-colors"
                >
                  HOLD SIZE {selectedSize} FOR 24 HOURS →
                </button>
              </div>

              {/* One-Tap WhatsApp Inquiry */}
              <a
                href={whatsappInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 text-xs font-mono text-ink/80 hover:text-ink underline underline-offset-4"
              >
                <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Have a question about fabric or bulk order? Ask on WhatsApp</span>
              </a>
            </div>

            {/* Collapsible Spec Accordions */}
            <div className="border-t border-hairline divide-y divide-hairline">
              {[
                {
                  key: ACCORDION_KEYS[0],
                  title: 'FABRIC GSM & CARE',
                  body: `${product.fabric}. ${product.careInstructions}`,
                },
                {
                  key: ACCORDION_KEYS[1],
                  title: 'FIT & PROPORTION NOTES',
                  body: `${product.fit}. Engineered for contemporary Indian proportions—take your regular size for our intended boxy drape, or use Find My Size above.`,
                },
                {
                  key: ACCORDION_KEYS[2],
                  title: 'DELIVERY & LOCAL PICKUP TIMINGS',
                  body: `Free shipping on orders ₹${brandConfig.storeDetails.freeShippingThreshold.toLocaleString('en-IN')}+. Same-day local delivery within ${brandConfig.storeDetails.deliveryRadiusKm} km (₹${brandConfig.storeDetails.localDeliveryFee}), Pan-India courier in 3–5 days, or free Store Pickup (${brandConfig.storeDetails.pickupReadyLabel}).`,
                },
                {
                  key: ACCORDION_KEYS[3],
                  title: 'EASY 7-DAY SIZE EXCHANGE',
                  body: 'Instant size exchange within 7 days of delivery at our flagship store or via doorstep pickup (tags intact, unworn condition).',
                },
              ].map((section) => {
                const isOpen = openAccordion === section.key;
                return (
                  <div key={section.key}>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenAccordion(isOpen ? null : section.key)
                      }
                      className="w-full py-3.5 flex items-center justify-between text-left"
                    >
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                        {section.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-muted transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    {isOpen && (
                      <p className="pb-4 text-xs text-muted leading-relaxed">{section.body}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Minimal Trust Footer inside PDP */}
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-hairline font-mono text-[10px] uppercase tracking-wider text-muted">
            <div className="flex items-center gap-2">
              <Truck className="w-3.5 h-3.5 text-ink" strokeWidth={1.5} />
              <span>SAME-DAY LOCAL DELIVERY</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-ink" strokeWidth={1.5} />
              <span>7-DAY EASY EXCHANGE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Mobile Bottom Conversion Bar (< md) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-studio/[0.98] border-t border-hairline px-3.5 py-2.5 flex items-center gap-2">
        <div className="shrink-0 pr-1">
          <p className="font-mono font-bold text-sm text-ink">
            ₹{product.price.toLocaleString('en-IN')}
          </p>
          <p className="font-mono text-[9px] uppercase text-muted">SIZE {selectedSize}</p>
        </div>

        <button
          type="button"
          onClick={() => setIsReserveOpen(true)}
          className="flex-1 py-2.5 border border-ink bg-white text-ink font-mono text-[10px] uppercase tracking-widest"
        >
          TRY IN STORE
        </button>

        <button
          type="button"
          onClick={() => handleAddToBag(true)}
          disabled={isOutOfStock}
          className="flex-1 py-2.5 bg-ink text-studio disabled:opacity-45 font-mono text-[10px] uppercase tracking-widest"
        >
          ADD TO BAG
        </button>
      </div>

      {/* Modals */}
      <SizeFinderModal
        isOpen={isSizeFinderOpen}
        onClose={() => setIsSizeFinderOpen(false)}
        onApplySize={(size) => setSelectedSize(size)}
        productName={product.shortName || product.name}
      />

      <ReserveModal
        isOpen={isReserveOpen}
        onClose={() => setIsReserveOpen(false)}
        product={product}
        colorway={activeColorway}
        size={selectedSize}
      />
    </main>
  );
}
