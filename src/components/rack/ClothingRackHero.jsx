import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { RACK_CATEGORIES } from '../../data/seedCatalog';
import { useStore } from '../../context/StoreContext';
import RackGarment from './RackGarment';
import GarmentVisual from '../common/GarmentVisual';
import MarqueeTicker from './MarqueeTicker';

export default function ClothingRackHero({ onInspectProduct }) {
  const { products, brandConfig } = useStore();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState('ALL DROPS');
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [lastFocusedIndex, setLastFocusedIndex] = useState(0);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);

  const mobileRailRef = useRef(null);
  const scrollRafRef = useRef(null);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'ALL DROPS') return products;
    if (selectedCategory === 'NEW ARRIVALS') return products.filter((p) => p.isNewDrop);
    return products.filter(
      (p) => p.category.toUpperCase() === selectedCategory.toUpperCase()
    );
  }, [products, selectedCategory]);

  // Keep active index bounded whenever category changes
  useEffect(() => {
    const midIdx = filteredProducts.length > 1 ? Math.floor(filteredProducts.length / 2) - 1 : 0;
    const safeIdx = Math.max(0, Math.min(midIdx, filteredProducts.length - 1));
    setHoveredIndex(null);
    setLastFocusedIndex(safeIdx);
    setMobileActiveIdx(0);
    if (mobileRailRef.current) {
      mobileRailRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [selectedCategory, filteredProducts.length]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  const activeDesktopProduct =
    filteredProducts[hoveredIndex ?? lastFocusedIndex] || filteredProducts[0];
  const activeMobileProduct = filteredProducts[mobileActiveIdx] || filteredProducts[0];

  const handleDesktopHover = useCallback((idx) => {
    setHoveredIndex(idx);
    if (idx !== null) setLastFocusedIndex(idx);
  }, []);

  // rAF-throttled centered garment detection on mobile snap carousel
  const handleMobileScroll = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const container = mobileRailRef.current;
      if (!container) return;
      const containerCenter = container.scrollLeft + container.clientWidth / 2;
      const cards = container.querySelectorAll('[data-rack-card="true"]');
      let closestIdx = 0;
      let closestDist = Infinity;
      for (let i = 0; i < cards.length; i += 1) {
        const card = cards[i];
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(containerCenter - cardCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }
      setMobileActiveIdx((prev) => (prev === closestIdx ? prev : closestIdx));
    });
  }, []);

  const scrollMobileTo = useCallback(
    (idx) => {
      const container = mobileRailRef.current;
      if (!container) return;
      const bounded = Math.max(0, Math.min(idx, filteredProducts.length - 1));
      const cards = container.querySelectorAll('[data-rack-card="true"]');
      const targetCard = cards[bounded];
      if (targetCard) {
        const targetScroll =
          targetCard.offsetLeft - container.clientWidth / 2 + targetCard.clientWidth / 2;
        container.scrollTo({ left: targetScroll, behavior: 'smooth' });
        setMobileActiveIdx(bounded);
      }
    },
    [filteredProducts.length]
  );

  return (
    <section className="relative min-h-[100dvh] w-full flex flex-col justify-between pt-20 bg-studio overflow-hidden">
      {/* Subtle Gallery Studio Radial Illumination */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 56% at 50% 42%, rgba(255,255,255,0.68) 0%, rgba(244,244,242,0) 75%)',
        }}
      />

      {/* Top Studio Header Tagline + Floating Category Filter Pills */}
      <div className="relative z-20 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-8 pt-2 sm:pt-4 flex flex-col items-center gap-3">
        <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-muted text-center">
          {brandConfig.tagline}
        </p>

        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar max-w-full py-1 px-1">
          {RACK_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`relative px-3.5 py-2 rounded-full text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.14em] whitespace-nowrap transition-colors ${
                  isActive
                    ? 'text-studio'
                    : 'text-ink/75 hover:text-ink bg-white/70 border border-hairline'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="rack-category-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-ink -z-10"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {isActive && (
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: brandConfig.accentColor }}
                    />
                  )}
                  {category}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* DESKTOP VIRTUAL HANGING RACK (>= 768px) */}
      <div className="hidden md:flex flex-col items-center justify-center relative z-10 flex-1 w-full max-w-[1440px] mx-auto px-6 py-4">
        <div
          className="relative w-full max-w-[1280px] flex flex-col items-center px-4 lg:px-8"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          {/* Wall-Mount Brackets & Brushed-Steel Clothing Rod */}
          <div className="relative w-full h-10 flex items-center justify-center pointer-events-none">
            <div className="absolute left-6 right-6 top-8 h-3 bg-black/10 blur-md rounded-full" />

            <div className="absolute left-0 lg:left-2 top-1/2 -translate-y-1/2 flex items-center z-20">
              <div className="w-2.5 h-11 rounded-sm bg-gradient-to-b from-neutral-500 via-neutral-200 to-neutral-700 border border-neutral-400 shadow-md" />
              <div className="w-3 h-3 rounded-r-sm bg-neutral-700" />
            </div>

            <div className="w-[calc(100%-24px)] h-[9px] rounded-full brushed-steel-rod z-10" />

            <div className="absolute right-0 lg:right-2 top-1/2 -translate-y-1/2 flex items-center z-20">
              <div className="w-3 h-3 rounded-l-sm bg-neutral-700" />
              <div className="w-2.5 h-11 rounded-sm bg-gradient-to-b from-neutral-500 via-neutral-200 to-neutral-700 border border-neutral-400 shadow-md" />
            </div>
          </div>

          {/* Garments Hanging Along the Rod */}
          <div className="rack-stage-perspective relative -mt-[56px] lg:-mt-[62px] xl:-mt-[65px] w-full px-8 flex items-start justify-center min-h-[290px] lg:min-h-[340px] xl:min-h-[370px] pt-2">
            <AnimatePresence initial={false}>
              {filteredProducts.map((product, idx) => (
                <RackGarment
                  key={product.id}
                  product={product}
                  index={idx}
                  hoveredIndex={hoveredIndex}
                  onHover={handleDesktopHover}
                  onSelect={onInspectProduct}
                  totalCount={filteredProducts.length}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Dynamic Bottom Rack Caption (Desktop) — Buttons stay stably mounted without key remounting */}
        {activeDesktopProduct && (
          <div className="mt-3 sm:mt-4 flex flex-col items-center gap-2.5 text-center relative z-30">
            <div className="flex items-center gap-3 flex-wrap justify-center">
              <span className="font-display font-bold text-base lg:text-lg uppercase tracking-[0.12em] text-ink">
                {activeDesktopProduct.name}
              </span>
              <span className="text-muted font-mono">—</span>
              <span className="font-mono font-semibold text-base lg:text-lg text-ink">
                ₹{activeDesktopProduct.price.toLocaleString('en-IN')}
              </span>
              {activeDesktopProduct.mrp > activeDesktopProduct.price && (
                <span className="font-mono text-xs text-muted line-through">
                  ₹{activeDesktopProduct.mrp.toLocaleString('en-IN')}
                </span>
              )}
            </div>

            <div className="flex items-center gap-4 flex-wrap justify-center">
              <div className="flex items-center gap-1.5">
                {activeDesktopProduct.colorways.map((cw) => (
                  <span
                    key={cw.name}
                    title={cw.name}
                    className="w-3 h-3 rounded-full border border-ink/20"
                    style={{ backgroundColor: cw.hex }}
                  />
                ))}
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted ml-1">
                  {activeDesktopProduct.colorways.length} COLORWAYS
                </span>
              </div>

              <button
                type="button"
                onClick={() => onInspectProduct(activeDesktopProduct)}
                className="px-4 py-2 rounded-full border border-ink/25 bg-white/85 hover:border-ink text-[11px] font-mono uppercase tracking-[0.14em] text-ink transition-colors"
              >
                QUICK HANGER VIEW
              </button>

              <button
                type="button"
                onClick={() => navigate(`/product/${activeDesktopProduct.slug}`)}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-ink text-studio hover:opacity-90 text-[11px] font-mono uppercase tracking-[0.14em] transition-opacity"
              >
                <span>SEE AVAILABILITY</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted/80">
              HOVER GARMENTS TO ROTATE • CLICK ANY PIECE FOR FRONT / BACK INSPECTION
            </p>
          </div>
        )}
      </div>

      {/* MOBILE SNAP-SCROLL RAIL (< 768px) — Glitch-free 2D Scale/Opacity */}
      <div className="flex md:hidden flex-col items-center justify-center relative z-10 flex-1 w-full py-3">
        <div className="relative w-full">
          {/* Continuous Metallic Steel Rod */}
          <div className="absolute left-3 right-3 top-[42px] h-[7px] rounded-full brushed-steel-rod z-10 pointer-events-none" />
          <div className="absolute left-2 top-[30px] w-2 h-8 rounded-sm bg-neutral-700 z-20 pointer-events-none" />
          <div className="absolute right-2 top-[30px] w-2 h-8 rounded-sm bg-neutral-700 z-20 pointer-events-none" />

          {/* Snap-Scrolling Garment Rail */}
          <div
            ref={mobileRailRef}
            onScroll={handleMobileScroll}
            className="w-full overflow-x-auto snap-x snap-mandatory no-scrollbar flex items-start pt-1.5 pb-4 px-[calc(50%-115px)] gap-3"
          >
            {filteredProducts.map((product, idx) => {
              const isCentered = idx === mobileActiveIdx;
              const cw = product.colorways[0];
              return (
                <button
                  key={product.id}
                  type="button"
                  data-rack-card="true"
                  onClick={() => {
                    if (isCentered) {
                      onInspectProduct(product);
                    } else {
                      scrollMobileTo(idx);
                    }
                  }}
                  className="snap-center shrink-0 w-[230px] flex flex-col items-center cursor-pointer select-none bg-transparent border-0 p-0 text-left"
                >
                  <div
                    className={`relative w-[220px] h-[275px] transition-transform duration-200 ease-out origin-top will-change-transform ${
                      isCentered
                        ? 'scale-[1.06] opacity-100 z-20'
                        : 'scale-[0.86] opacity-55 z-0'
                    }`}
                  >
                    <GarmentVisual
                      src={cw.frontImage}
                      alt={product.name}
                      cssFilter={cw.cssFilter}
                      silhouette={product.silhouette}
                      colorHex={cw.hex}
                      className="w-full h-full"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile Floating Cue + Active Caption */}
        {activeMobileProduct && (
          <div className="w-full px-5 mt-1 flex flex-col items-center text-center gap-2.5">
            <button
              type="button"
              onClick={() => onInspectProduct(activeMobileProduct)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 border border-hairline text-[10px] font-mono uppercase tracking-[0.16em] text-ink"
            >
              <Sparkles
                className="w-3 h-3"
                style={{ color: brandConfig.accentColor }}
                strokeWidth={1.75}
              />
              <span>TAP GARMENT TO INSPECT</span>
            </button>

            <div className="flex items-center justify-center gap-3 w-full">
              <button
                type="button"
                onClick={() => scrollMobileTo(mobileActiveIdx - 1)}
                disabled={mobileActiveIdx === 0}
                className="p-2.5 rounded-full border border-hairline bg-white/80 disabled:opacity-30"
                aria-label="Previous garment"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              </button>

              <div className="flex-1 min-w-0 px-1">
                <h2 className="font-display font-bold text-xs uppercase tracking-[0.08em] text-ink leading-tight line-clamp-2">
                  {activeMobileProduct.shortName || activeMobileProduct.name}
                </h2>
                <p className="font-mono text-sm font-semibold text-ink mt-0.5">
                  ₹{activeMobileProduct.price.toLocaleString('en-IN')}
                  <span className="ml-2 text-[11px] font-normal text-muted">
                    ({mobileActiveIdx + 1}/{filteredProducts.length})
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => scrollMobileTo(mobileActiveIdx + 1)}
                disabled={mobileActiveIdx >= filteredProducts.length - 1}
                className="p-2.5 rounded-full border border-hairline bg-white/80 disabled:opacity-30"
                aria-label="Next garment"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex items-center gap-2.5 w-full max-w-xs pt-0.5">
              <button
                type="button"
                onClick={() => onInspectProduct(activeMobileProduct)}
                className="flex-1 py-2.5 border border-ink text-[11px] font-mono uppercase tracking-[0.14em] bg-white text-ink"
              >
                FRONT / BACK
              </button>
              <button
                type="button"
                onClick={() => navigate(`/product/${activeMobileProduct.slug}`)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-ink text-studio text-[11px] font-mono uppercase tracking-[0.14em]"
              >
                <span>AVAILABILITY</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Infinite Neon Marquee Ticker */}
      <MarqueeTicker />
    </section>
  );
}
