import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Layers, Sparkles, X } from 'lucide-react';
import { SIZE_ORDER } from '../../data/seedCatalog';
import { useStore } from '../../context/StoreContext';
import GarmentVisual from '../common/GarmentVisual';

export default function ShopTheLookDrawer({ look, onClose }) {
  const { products, brandConfig, addLookBundleToCart } = useStore();
  const [selectedSizes, setSelectedSizes] = useState({});

  const resolvedItems = React.useMemo(() => {
    if (!look) return [];
    return look.items
      .map((entry) => {
        const product = products.find((p) => p.id === entry.productId);
        if (!product) return null;
        const colorway =
          product.colorways.find(
            (c) => c.name.toUpperCase() === entry.colorwayName.toUpperCase()
          ) || product.colorways[0];
        return {
          ...entry,
          product,
          colorway,
        };
      })
      .filter(Boolean);
  }, [look, products]);

  useEffect(() => {
    if (!look) return;
    const defaults = {};
    resolvedItems.forEach(({ product, colorway }) => {
      const mStock = colorway.stock?.M ?? 0;
      const available =
        mStock > 0
          ? 'M'
          : SIZE_ORDER.find((s) => (colorway.stock?.[s] ?? 0) > 0) || 'M';
      defaults[product.id] = available;
    });
    setSelectedSizes(defaults);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [look?.id]);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [onClose]);

  const totalMrp = resolvedItems.reduce((sum, entry) => sum + entry.product.price, 0);
  const bundleDiscount = Math.round(totalMrp * 0.1);
  const bundleTotal = totalMrp - bundleDiscount;

  return (
    <AnimatePresence>
      {look && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={`Shop ${look.title}`}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-studio border-l border-hairline flex flex-col justify-between"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-hairline bg-white flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-ink" strokeWidth={1.5} />
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                    SHOP THIS FIT • SAVE 10%
                  </span>
                </div>
                <h3 className="font-display font-extrabold text-lg uppercase tracking-wider mt-0.5">
                  {look.title}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 border border-hairline hover:border-ink"
                aria-label="Close outfit drawer"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            {/* Outfit Pieces */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <p className="text-xs text-muted leading-relaxed">{look.description}</p>

              {resolvedItems.map(({ product, colorway, role }) => {
                const chosenSize =
                  selectedSizes[product.id] ||
                  ((colorway.stock?.M ?? 0) > 0
                    ? 'M'
                    : SIZE_ORDER.find((s) => (colorway.stock?.[s] ?? 0) > 0) || 'M');
                return (
                  <div
                    key={product.id}
                    className="p-4 bg-white border border-hairline space-y-3"
                  >
                    <div className="flex gap-4">
                      <div className="w-20 h-24 bg-studio border border-hairline shrink-0 flex items-center justify-center p-1">
                        <GarmentVisual
                          src={colorway.frontImage}
                          alt={product.name}
                          cssFilter={colorway.cssFilter}
                          silhouette={product.silhouette}
                          colorHex={colorway.hex}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="font-mono text-[9px] uppercase tracking-widest text-muted">
                          {role} • {colorway.name}
                        </span>
                        <h4 className="font-display font-bold text-xs uppercase tracking-wider text-ink mt-0.5 truncate">
                          {product.name}
                        </h4>
                        <p className="font-mono text-sm font-bold text-ink mt-1">
                          ₹{product.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    {/* Individual Size Selector */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-hairline">
                      <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                        SIZE:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {SIZE_ORDER.map((size) => {
                          const count = colorway.stock?.[size] ?? 0;
                          const soldOut = count <= 0;
                          const isSelected = chosenSize === size;
                          return (
                            <button
                              key={size}
                              type="button"
                              disabled={soldOut}
                              onClick={() =>
                                setSelectedSizes((prev) => ({
                                  ...prev,
                                  [product.id]: size,
                                }))
                              }
                              className={`px-2.5 py-1 border font-mono text-[10px] uppercase transition-colors ${
                                isSelected
                                  ? 'border-ink bg-ink text-studio font-bold'
                                  : soldOut
                                    ? 'border-hairline text-muted/40 line-through cursor-not-allowed'
                                    : 'border-hairline bg-studio text-ink hover:border-ink'
                              }`}
                            >
                              {size}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Footer CTA */}
            <div className="p-6 border-t border-hairline bg-white space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-muted">INDIVIDUAL PIECES ({resolvedItems.length})</span>
                <span className="text-muted line-through">
                  ₹{totalMrp.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <Check className="w-3.5 h-3.5" strokeWidth={2} />
                  OUTFIT BUNDLE SAVINGS (10% OFF)
                </span>
                <span className="text-emerald-700 font-semibold">
                  -₹{bundleDiscount.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-hairline">
                <span className="font-display font-bold text-sm uppercase tracking-wider">
                  BUNDLE TOTAL
                </span>
                <span className="font-mono font-bold text-lg text-ink">
                  ₹{bundleTotal.toLocaleString('en-IN')}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  const selections = resolvedItems.map(({ product, colorway }) => ({
                    product,
                    colorway,
                    size: selectedSizes[product.id] || 'M',
                  }));
                  addLookBundleToCart(look, selections);
                  onClose();
                }}
                className="w-full py-4 bg-ink text-studio font-mono text-xs font-semibold uppercase tracking-[0.16em] inline-flex items-center justify-center gap-2 hover:opacity-90"
              >
                <Sparkles
                  className="w-3.5 h-3.5"
                  style={{ color: brandConfig.accentColor }}
                  strokeWidth={1.75}
                />
                <span>ADD FULL OUTFIT (SAVE 10%)</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
