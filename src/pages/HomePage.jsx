import React, { useEffect, useState } from 'react';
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

  const handlePrevProduct = () => {
    if (products.length === 0) return;
    const prevIdx = (inspectedIdx - 1 + products.length) % products.length;
    setInspectedProductId(products[prevIdx].id);
  };

  const handleNextProduct = () => {
    if (products.length === 0) return;
    const nextIdx = (inspectedIdx + 1) % products.length;
    setInspectedProductId(products[nextIdx].id);
  };

  return (
    <>
      <ClothingRackHero onInspectProduct={(product) => setInspectedProductId(product.id)} />

      <LookbookSection />

      <StoreShowcaseSection />

      <AnimatePresence>
        {inspectedProduct && (
          <FocusedHangerModal
            product={inspectedProduct}
            onClose={() => setInspectedProductId(null)}
            onPrevProduct={handlePrevProduct}
            onNextProduct={handleNextProduct}
          />
        )}
      </AnimatePresence>
    </>
  );
}
