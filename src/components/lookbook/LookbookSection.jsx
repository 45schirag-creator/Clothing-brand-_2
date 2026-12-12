import React, { useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';
import SEED_LOOKBOOK from '../../data/seedLookbook';
import { useStore } from '../../context/StoreContext';
import GarmentVisual from '../common/GarmentVisual';
import ShopTheLookDrawer from './ShopTheLookDrawer';

export default function LookbookSection() {
  const { products, brandConfig } = useStore();
  const [activeLook, setActiveLook] = useState(null);

  return (
    <section
      id="lookbook"
      className="py-16 sm:py-24 border-b border-hairline bg-studio"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
              <Layers className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>CURATED OUTFIT BUNDLES</span>
            </div>
            <h2 className="font-display font-extrabold text-2xl sm:text-4xl uppercase tracking-[0.04em] text-ink mt-1.5">
              SHOP THE LOOK — SAVE 10%
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-muted max-w-md">
            Complete studio silhouettes styled straight from the rack. Pick individual sizes
            for each layer and save 10% on the full fit.
          </p>
        </div>

        {/* 3 Curated Outfit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SEED_LOOKBOOK.map((look, lookIndex) => {
            const items = look.items
              .map((entry) => {
                const product = products.find((p) => p.id === entry.productId);
                if (!product) return null;
                const colorway =
                  product.colorways.find(
                    (c) => c.name.toUpperCase() === entry.colorwayName.toUpperCase()
                  ) || product.colorways[0];
                return { ...entry, product, colorway };
              })
              .filter(Boolean);

            const totalMrp = items.reduce((sum, item) => sum + item.product.price, 0);
            const bundlePrice = Math.round(totalMrp * 0.9);

            return (
              <div
                key={look.id}
                onClick={() => setActiveLook(look)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveLook(look);
                  }
                }}
                className="group bg-white border border-hairline hover:border-ink transition-colors cursor-pointer flex flex-col justify-between"
              >
                {/* Real Studio Outfit Garment Composition Stage */}
                <div className="relative h-[340px] sm:h-[370px] bg-[#EAEAE6] overflow-hidden border-b border-hairline p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between z-10">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink/70">
                      0{lookIndex + 1} / {look.items.length} PIECES
                    </span>
                    <span
                      className="px-2 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ink"
                      style={{ backgroundColor: brandConfig.accentColor }}
                    >
                      {look.tag}
                    </span>
                  </div>

                  {/* Mini Steel Rail + Overlapping Studio Garments */}
                  <div className="relative flex-1 flex items-center justify-center my-2">
                    <div className="absolute top-5 left-6 right-6 h-[5px] rounded-full brushed-steel-rod opacity-80" />
                    <div className="relative w-full h-full flex items-center justify-center pt-2">
                      {items.map((item, idx) => (
                        <div
                          key={item.product.id}
                          className={`relative transition-transform duration-300 group-hover:scale-[1.04] ${
                            items.length === 3
                              ? idx === 1
                                ? 'w-36 h-48 z-20 -mx-6'
                                : 'w-32 h-44 z-10'
                              : 'w-36 h-48 -mx-3'
                          }`}
                        >
                          <GarmentVisual
                            src={item.colorway.frontImage}
                            alt={item.product.name}
                            cssFilter={item.colorway.cssFilter}
                            silhouette={item.product.silhouette}
                            colorHex={item.colorway.hex}
                            className="w-full h-full drop-shadow-[0_12px_14px_rgba(0,0,0,0.08)]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 z-10">
                    {items.map((item) => (
                      <span
                        key={item.product.id}
                        className="px-2 py-0.5 bg-white/85 border border-hairline font-mono text-[9px] uppercase tracking-wider text-ink"
                      >
                        {item.role}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Metadata */}
                <div className="p-5 sm:p-6 space-y-4">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                      {look.subtitle}
                    </p>
                    <h3 className="font-display font-bold text-lg uppercase tracking-wider text-ink mt-1">
                      {look.title}
                    </h3>
                    <p className="text-xs text-muted mt-1.5 line-clamp-2">{look.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-hairline">
                    <div>
                      <span className="font-mono text-xs text-muted line-through mr-2">
                        ₹{totalMrp.toLocaleString('en-IN')}
                      </span>
                      <span className="font-mono font-bold text-base text-ink">
                        ₹{bundlePrice.toLocaleString('en-IN')}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-ink group-hover:translate-x-1 transition-transform">
                      <span>SHOP FIT</span>
                      <ArrowUpRight className="w-4 h-4" strokeWidth={1.5} />
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <ShopTheLookDrawer look={activeLook} onClose={() => setActiveLook(null)} />
    </section>
  );
}
