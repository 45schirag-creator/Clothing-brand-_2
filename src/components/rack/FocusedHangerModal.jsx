import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Heart, X } from 'lucide-react';
import { SIZE_ORDER } from '../../data/seedCatalog';
import { useStore } from '../../context/StoreContext';
import GarmentVisual from '../common/GarmentVisual';

export default function FocusedHangerModal({
  product,
  onClose,
  onPrevProduct,
  onNextProduct,
}) {
  const { brandConfig, wishlist, toggleWishlist } = useStore();
  const navigate = useNavigate();

  const [colorIdx, setColorIdx] = useState(0);
  const [viewSide, setViewSide] = useState('front');

  // Reset colorway and side when switching between products
  useEffect(() => {
    setColorIdx(0);
    setViewSide('front');
  }, [product?.id]);

  // Keyboard navigation (Left/Right arrows cycle products, Esc closes)
  useEffect(() => {
    if (!product) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') onPrevProduct();
      else if (e.key === 'ArrowRight') onNextProduct();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose, onPrevProduct, onNextProduct]);

  if (!product) return null;

  const activeColorway = product.colorways[colorIdx] || product.colorways[0];
  const hasBackView = Boolean(activeColorway?.backImage);
  const effectiveSide = viewSide === 'back' && hasBackView ? 'back' : 'front';
  const displayedImage =
    effectiveSide === 'back' ? activeColorway.backImage : activeColorway.frontImage;

  const secondaryColorways = product.colorways
    .map((cw, idx) => ({ cw, idx }))
    .filter((entry) => entry.idx !== colorIdx);

  const isSaved = wishlist.includes(product.id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-studio/95 backdrop-blur-md flex flex-col justify-between overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="max-w-[1440px] mx-auto w-full px-4 sm:px-8 pt-5 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-muted">
            {product.category} / {product.sku}
          </span>
          {product.isNewDrop && (
            <span
              className="px-2 py-0.5 text-[10px] font-mono font-bold uppercase tracking-widest text-ink"
              style={{ backgroundColor: brandConfig.accentColor }}
            >
              NEW DROP
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className={`p-2.5 rounded-full border transition-colors ${
              isSaved
                ? 'border-ink bg-ink text-studio'
                : 'border-hairline bg-white/80 text-ink hover:border-ink'
            }`}
            aria-label={isSaved ? 'Remove from saved' : 'Save item'}
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.5}
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-full border border-hairline bg-white/80 text-ink hover:border-ink transition-colors"
            aria-label="Close inspection view"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      </div>

      {/* Main Hanger Studio Stage with Depth-of-Field Colorways */}
      <div className="relative flex-1 flex items-center justify-center max-w-[1440px] mx-auto w-full px-4 sm:px-12 py-2 min-h-[340px]">
        {/* Left Collection Arrow */}
        <button
          type="button"
          onClick={onPrevProduct}
          className="absolute left-3 sm:left-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-hairline bg-white/90 hover:border-ink flex items-center justify-center shadow-sm transition-colors"
          aria-label="Previous garment in collection"
        >
          <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
        </button>

        {/* Studio Overhead Rod Segment */}
        <div className="relative w-full max-w-3xl flex flex-col items-center">
          <div className="w-72 sm:w-96 h-[7px] rounded-full brushed-steel-rod opacity-80 mb-[-42px] sm:mb-[-48px] z-10 pointer-events-none" />

          <div className="relative w-full h-[310px] sm:h-[380px] md:h-[420px] flex items-center justify-center">
            {/* Depth-of-Field Blurred Colorway Previews (Behind & Right) */}
            {secondaryColorways.slice(0, 3).map(({ cw, idx }, stackIndex) => (
              <motion.button
                key={cw.name}
                type="button"
                onClick={() => setColorIdx(idx)}
                initial={false}
                animate={{
                  x: 110 + stackIndex * 54,
                  y: 10 + stackIndex * 4,
                  scale: 0.88 - stackIndex * 0.06,
                  opacity: 0.65 - stackIndex * 0.14,
                }}
                whileHover={{ opacity: 0.9, scale: 0.91 }}
                transition={{ type: 'spring', stiffness: 240, damping: 24 }}
                style={{ zIndex: 10 - stackIndex }}
                title={`Switch to ${cw.name}`}
                className="hidden sm:flex absolute w-[220px] md:w-[270px] h-[300px] md:h-[360px] items-center justify-center blur-[2px] hover:blur-[0.5px] cursor-pointer transition-[filter]"
              >
                <GarmentVisual
                  src={cw.frontImage}
                  alt={`${product.name} in ${cw.name}`}
                  cssFilter={cw.cssFilter}
                  silhouette={product.silhouette}
                  colorHex={cw.hex}
                  className="w-full h-full"
                />
              </motion.button>
            ))}

            {/* Active Focused Garment */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${product.id}-${activeColorway.name}-${effectiveSide}`}
                initial={{ opacity: 0, rotateY: effectiveSide === 'back' ? 18 : -18, scale: 0.96 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: effectiveSide === 'back' ? -18 : 18, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="relative z-20 w-[250px] sm:w-[310px] md:w-[340px] h-[300px] sm:h-[370px] md:h-[410px] flex items-center justify-center"
              >
                <GarmentVisual
                  src={displayedImage}
                  alt={`${product.name} (${activeColorway.name}, ${effectiveSide} view)`}
                  cssFilter={activeColorway.cssFilter}
                  silhouette={product.silhouette}
                  colorHex={activeColorway.hex}
                  className="w-full h-full drop-shadow-[0_22px_28px_rgba(0,0,0,0.1)]"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Collection Arrow */}
        <button
          type="button"
          onClick={onNextProduct}
          className="absolute right-3 sm:right-8 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-hairline bg-white/90 hover:border-ink flex items-center justify-center shadow-sm transition-colors"
          aria-label="Next garment in collection"
        >
          <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
        </button>
      </div>

      {/* Bottom Interactive Inspection Controls */}
      <div className="max-w-3xl mx-auto w-full px-4 pb-6 pt-2 flex flex-col items-center gap-3.5 text-center">
        {/* Title & Price */}
        <div>
          <h2 className="font-display font-extrabold text-lg sm:text-2xl uppercase tracking-[0.08em] text-ink">
            {product.name}
          </h2>
          <div className="mt-1 flex items-center justify-center gap-3 font-mono text-sm">
            <span className="font-bold text-ink">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            {product.mrp > product.price && (
              <span className="text-xs text-muted line-through">
                ₹{product.mrp.toLocaleString('en-IN')}
              </span>
            )}
            <span className="text-[11px] text-muted">• {product.fabric.split(',')[0]}</span>
          </div>
        </div>

        {/* Front / Back Toggle + Colorway Swatches */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          {hasBackView ? (
            <div className="inline-flex p-1 rounded-full bg-white border border-hairline">
              {['front', 'back'].map((side) => {
                const active = effectiveSide === side;
                return (
                  <button
                    key={side}
                    type="button"
                    onClick={() => setViewSide(side)}
                    className={`relative px-4 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.16em] transition-colors ${
                      active ? 'text-studio' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="hanger-view-toggle"
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-ink"
                      />
                    )}
                    <span className="relative z-10">{side}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <span className="px-3.5 py-1.5 rounded-full bg-white border border-hairline text-[10px] font-mono uppercase tracking-[0.16em] text-muted">
              FRONT STUDIO VIEW
            </span>
          )}

          {/* Colorway Pills */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {product.colorways.map((cw, idx) => {
              const isSelected = idx === colorIdx;
              return (
                <button
                  key={cw.name}
                  type="button"
                  onClick={() => setColorIdx(idx)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-[0.12em] border transition-all ${
                    isSelected
                      ? 'border-ink bg-ink text-studio'
                      : 'border-hairline bg-white text-ink hover:border-ink/50'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: cw.hex }}
                  />
                  <span>{cw.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Stock Micro-Bar */}
        <div className="flex items-center justify-center gap-3 sm:gap-4 px-4 py-2 bg-white/80 border border-hairline rounded-full">
          <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
            LIVE STOCK:
          </span>
          <div className="flex items-center gap-2.5">
            {SIZE_ORDER.map((size) => {
              const count = activeColorway.stock?.[size] ?? 0;
              const inStock = count > 0;
              const lowStock = count > 0 && count <= 2;
              return (
                <span
                  key={size}
                  className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                    inStock ? 'text-ink font-medium' : 'text-muted/50 line-through'
                  }`}
                  title={inStock ? `${count} left in ${size}` : `Sold out in ${size}`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      !inStock
                        ? 'bg-neutral-300'
                        : lowStock
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                    }`}
                  />
                  {size}
                </span>
              );
            })}
          </div>
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => {
            onClose();
            navigate(
              `/product/${product.slug}?color=${encodeURIComponent(activeColorway.name)}`
            );
          }}
          className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 bg-ink text-studio hover:opacity-90 font-mono text-xs uppercase tracking-[0.18em] transition-all"
        >
          <span>SEE AVAILABILITY &amp; BUY</span>
          <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
}
