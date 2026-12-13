import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Lock, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../context/StoreContext';

export default function Header() {
  const {
    brandConfig,
    cartSummary,
    wishlist,
    setIsCartOpen,
    setIsSearchOpen,
    setIsWishlistOpen,
    setIsAboutOpen,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 h-16 transition-colors duration-200 ${
          scrolled
            ? 'bg-studio/95 border-b border-hairline'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="relative max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Left Navigation */}
          <div className="flex items-center gap-5 lg:gap-7">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 -ml-1.5 text-ink hover:opacity-70 transition-opacity"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>

            <nav className="hidden md:flex items-center gap-5 lg:gap-7">
              <button
                type="button"
                onClick={() => setIsAboutOpen(true)}
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                ABOUT
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('lookbook')}
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                LOOKBOOK
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('visit-store')}
                className="text-[11px] font-medium uppercase tracking-[0.16em] text-ink hover:opacity-60 transition-opacity whitespace-nowrap"
              >
                VISIT STORE
              </button>
            </nav>
          </div>

          {/* Center Stylized Brand Logo */}
          <div className="md:absolute md:left-1/2 md:-translate-x-1/2 flex justify-center">
            <Link
              to="/"
              className="group inline-flex items-center gap-2 transition-transform duration-200 hover:scale-[1.03]"
              aria-label={brandConfig.brandName}
            >
              <span
                className="inline-flex items-center justify-center w-6 h-6 rounded-sm text-ink font-mono text-[10px] font-bold tracking-tighter"
                style={{ backgroundColor: brandConfig.accentColor }}
              >
                {brandConfig.brandName.slice(0, 2).toUpperCase()}
              </span>
              <span
                className="font-display font-extrabold text-xs sm:text-base md:text-lg tracking-[0.14em] sm:tracking-[0.16em] uppercase whitespace-nowrap px-2 py-0.5 rounded-sm bg-ink text-studio"
                style={{
                  color: brandConfig.accentColor,
                }}
              >
                {brandConfig.brandName}
              </span>
            </Link>
          </div>

          {/* Right Utility Actions */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-4">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex items-center gap-1.5 p-2 sm:p-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink hover:opacity-60 transition-opacity"
              aria-label="Search products"
            >
              <Search className="w-4 h-4 md:w-3.5 md:h-3.5" strokeWidth={1.5} />
              <span className="hidden lg:inline">SEARCH</span>
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              className="relative inline-flex items-center gap-1.5 p-2 sm:p-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink hover:opacity-60 transition-opacity"
              aria-label="Saved items"
            >
              <Heart className="w-4 h-4 md:w-3.5 md:h-3.5" strokeWidth={1.5} />
              <span className="hidden lg:inline">SAVED</span>
              {wishlist.length > 0 && (
                <span className="font-mono text-[10px] font-semibold px-1 rounded-full bg-ink text-studio">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-1.5 p-2 sm:p-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-ink hover:opacity-60 transition-opacity"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="w-4 h-4 md:w-3.5 md:h-3.5" strokeWidth={1.5} />
              <span className="font-mono text-[11px] font-semibold">
                <span className="hidden sm:inline">BAG </span>({cartSummary.itemCount})
              </span>
            </button>

            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center justify-center w-7 h-7 rounded-full border border-hairline bg-white/70 text-ink hover:border-ink transition-colors"
              title="Store Admin Panel"
              aria-label="Store Admin Panel"
            >
              <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-ink/50 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="w-72 max-w-[82vw] h-full bg-studio border-r border-hairline p-6 flex flex-col justify-between"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-hairline">
                  <span className="font-display font-extrabold text-sm tracking-[0.16em] uppercase">
                    {brandConfig.brandName}
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-1 text-ink"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" strokeWidth={1.5} />
                  </button>
                </div>

                <div className="mt-8 flex flex-col gap-5">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsAboutOpen(true);
                    }}
                    className="text-left font-display text-lg font-bold uppercase tracking-wider text-ink"
                  >
                    ABOUT STUDIO
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('lookbook')}
                    className="text-left font-display text-lg font-bold uppercase tracking-wider text-ink"
                  >
                    LOOKBOOK
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('visit-store')}
                    className="text-left font-display text-lg font-bold uppercase tracking-wider text-ink"
                  >
                    VISIT STORE
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setIsSearchOpen(true);
                    }}
                    className="text-left font-display text-lg font-bold uppercase tracking-wider text-ink"
                  >
                    SEARCH DROPS
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-hairline space-y-3">
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between w-full px-4 py-3 border border-ink text-xs font-mono uppercase tracking-widest bg-white hover:bg-ink hover:text-white transition-colors"
                >
                  <span>STORE ADMIN</span>
                  <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
                </Link>
                <p className="text-[11px] font-mono text-muted">
                  {brandConfig.storeDetails.hoursLabel}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
