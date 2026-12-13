import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useStore } from '../context/StoreContext';
import ClothingRackHero from '../components/rack/ClothingRackHero';
import FocusedHangerModal from '../components/rack/FocusedHangerModal';
import LookbookSection from '../components/lookbook/LookbookSection';
import StoreShowcaseSection from '../components/store/StoreShowcaseSection';

export default function HomePage() {
  const { brandConfig, products } = useStore();
  const [inspectedProductId, setInspectedProductId] = useState(null);

  useEffect(() => {
    document.title = `${brandConfig.brandName} — ${brandConfig.tagline}`;
  }, [brandConfig.brandName, brandConfig.tagline]);

  const inspectedIdx = products.findIndex((p) => p.id === inspectedProductId);
  const inspectedProduct = inspectedIdx >= 0 ? products[inspectedIdx] : null;

  const handleClose = useCallback(() => setInspectedProductId(null), []);

  const handlePrevProduct = useCallback(() => {
    setInspectedProductId((currentId) => {
      if (products.length === 0) return null;
      const idx = products.findIndex((p) => p.id === currentId);
      const prevIdx = (idx - 1 + products.length) % products.length;
      return products[prevIdx].id;
    });
  }, [products]);

  const handleNextProduct = useCallback(() => {
    setInspectedProductId((currentId) => {
      if (products.length === 0) return null;
      const idx = products.findIndex((p) => p.id === currentId);
      const nextIdx = (idx + 1) % products.length;
      return products[nextIdx].id;
    });
  }, [products]);

  return (
    <>
      <ClothingRackHero onInspectProduct={(product) => setInspectedProductId(product.id)} />

      <LookbookSection />

      <StoreShowcaseSection />

      <AnimatePresence>
        {inspectedProduct && (
          <FocusedHangerModal
            product={inspectedProduct}
            onClose={handleClose}
            onPrevProduct={handlePrevProduct}
            onNextProduct={handleNextProduct}
          />
        )}
      </AnimatePresence>
    </>
  );
}
