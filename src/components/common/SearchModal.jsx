import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import GarmentVisual from './GarmentVisual';

export default function SearchModal() {
  const { products, isSearchOpen, setIsSearchOpen } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isSearchOpen]);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.colorways.some((cw) => cw.name.toLowerCase().includes(q))
    );
  }, [products, query]);

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 flex items-start justify-center pt-16 sm:pt-24 px-4"
          onClick={() => setIsSearchOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Products"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-studio border border-hairline shadow-2xl overflow-hidden"
          >
            <div className="flex items-center gap-3 px-5 py-4 bg-white border-b border-hairline">
              <Search className="w-4 h-4 text-muted shrink-0" strokeWidth={1.5} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search oversized tees, 420 GSM, cargos, crimson, SKU..."
                className="flex-1 bg-transparent text-sm text-ink focus:outline-none placeholder:text-muted/70"
              />
              <span className="hidden sm:inline font-mono text-[10px] px-2 py-0.5 border border-hairline text-muted">
                ESC
              </span>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-1 text-ink hover:opacity-60"
                aria-label="Close search"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="max-h-[60dvh] overflow-y-auto divide-y divide-hairline">
              {matches.length === 0 ? (
                <div className="p-8 text-center font-mono text-xs text-muted uppercase">
                  NO PIECES MATCH &ldquo;{query}&rdquo;
                </div>
              ) : (
                matches.map((p) => {
                  const cw = p.colorways[0];
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setIsSearchOpen(false);
                        navigate(`/product/${p.slug}`);
                      }}
                      className="w-full px-5 py-3.5 bg-studio hover:bg-white flex items-center gap-4 text-left transition-colors"
                    >
                      <div className="w-12 h-14 bg-white border border-hairline shrink-0 p-1 flex items-center justify-center">
                        <GarmentVisual
                          src={cw.frontImage}
                          alt={p.name}
                          cssFilter={cw.cssFilter}
                          silhouette={p.silhouette}
                          colorHex={cw.hex}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                          {p.category} • {p.sku}
                        </span>
                        <h4 className="font-display font-bold text-xs sm:text-sm uppercase tracking-wider text-ink truncate">
                          {p.name}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono text-xs font-bold text-ink">
                          ₹{p.price.toLocaleString('en-IN')}
                        </span>
                        <ArrowRight className="w-4 h-4 text-muted" strokeWidth={1.5} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
