import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Heart, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import GarmentVisual from './GarmentVisual';

export default function WishlistDrawer() {
  const { products, wishlist, toggleWishlist, isWishlistOpen, setIsWishlistOpen } =
    useStore();
  const navigate = useNavigate();

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-ink/50 flex justify-end"
          onClick={() => setIsWishlistOpen(false)}
        >
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Saved Items"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-studio border-l border-hairline flex flex-col"
          >
            <div className="px-6 py-4 border-b border-hairline bg-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-ink" strokeWidth={1.5} />
                <h2 className="font-display font-bold text-sm uppercase tracking-[0.16em]">
                  SAVED PIECES ({savedProducts.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsWishlistOpen(false)}
                className="p-2 border border-hairline hover:border-ink"
                aria-label="Close saved items"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-3">
              {savedProducts.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
                  <Heart className="w-9 h-9 text-muted/40" strokeWidth={1.25} />
                  <p className="font-display font-bold text-sm uppercase tracking-wider">
                    NO SAVED GARMENTS YET
                  </p>
                  <p className="text-xs text-muted max-w-xs">
                    Tap the heart icon while inspecting pieces on the rack to shortlist them for
                    later.
                  </p>
                </div>
              ) : (
                savedProducts.map((product) => {
                  const cw = product.colorways[0];
                  return (
                    <div
                      key={product.id}
                      className="p-3.5 bg-white border border-hairline flex items-center gap-3.5"
                    >
                      <div className="w-16 h-20 bg-studio border border-hairline shrink-0 p-1 flex items-center justify-center">
                        <GarmentVisual
                          src={cw.frontImage}
                          alt={product.name}
                          cssFilter={cw.cssFilter}
                          silhouette={product.silhouette}
                          colorHex={cw.hex}
                          className="w-full h-full"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <span className="font-mono text-[10px] uppercase tracking-widest text-muted">
                          {product.category}
                        </span>
                        <h4 className="font-display font-bold text-xs uppercase tracking-wider text-ink truncate">
                          {product.name}
                        </h4>
                        <p className="font-mono text-xs font-bold text-ink mt-1">
                          ₹{product.price.toLocaleString('en-IN')}
                        </p>

                        <button
                          type="button"
                          onClick={() => {
                            setIsWishlistOpen(false);
                            navigate(`/product/${product.slug}`);
                          }}
                          className="mt-2 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-ink underline underline-offset-4"
                        >
                          <span>SELECT SIZE</span>
                          <ArrowRight className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="p-2 text-muted hover:text-rose-600"
                        aria-label={`Remove ${product.name} from saved`}
                        title="Remove from saved"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
