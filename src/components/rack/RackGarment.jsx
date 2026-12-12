import React from 'react';
import { motion } from 'framer-motion';
import GarmentVisual from '../common/GarmentVisual';

const RackGarment = React.forwardRef(function RackGarment(
  { product, index, hoveredIndex, onHover, onSelect, totalCount },
  ref
) {
  const defaultColorway = product.colorways[0];
  const isHovered = hoveredIndex === index;
  const hasAnyHovered = hoveredIndex !== null;

  // Spread neighbors smoothly outward along the rod when any garment is hovered
  let shiftX = 0;
  if (hasAnyHovered && !isHovered) {
    const distance = index - hoveredIndex;
    const direction = distance < 0 ? -1 : 1;
    const magnitude = Math.max(16, 42 - Math.abs(distance) * 8);
    shiftX = direction * magnitude;
  }

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0.96, y: 0 }}
      animate={{
        opacity: hasAnyHovered ? (isHovered ? 1 : 0.78) : 0.98,
        x: shiftX,
        y: isHovered ? -4 : 0,
        scale: isHovered ? 1.12 : 0.94,
        rotateY: isHovered ? 0 : -38,
      }}
      exit={{ opacity: 0, scale: 0.85, y: 12 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 24,
        mass: 0.9,
      }}
      onMouseEnter={() => onHover(index)}
      onFocus={() => onHover(index)}
      onClick={() => onSelect(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(product);
        }
      }}
      aria-label={`Inspect ${product.name}, ₹${product.price}`}
      style={{
        zIndex: isHovered ? 40 : totalCount - index,
        transformOrigin: '50% 11%',
        marginLeft: index === 0 ? '0px' : '-22px',
        marginRight: '-6px',
      }}
      className="relative preserve-3d cursor-pointer select-none outline-none focus-visible:ring-1 focus-visible:ring-ink group"
    >
      <div
        className="relative w-[166px] lg:w-[200px] xl:w-[222px] h-[246px] lg:h-[296px] xl:h-[326px] flex items-start justify-center"
        style={{
          marginTop: product.hookOffsetY || '0px',
        }}
      >
        <GarmentVisual
          src={defaultColorway.frontImage}
          alt={product.name}
          cssFilter={defaultColorway.cssFilter}
          silhouette={product.silhouette}
          colorHex={defaultColorway.hex}
          className="w-full h-full drop-shadow-[0_18px_20px_rgba(0,0,0,0.12)]"
        />

        {product.isNewDrop && isHovered && (
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest bg-ink text-accent whitespace-nowrap"
          >
            NEW DROP
          </motion.span>
        )}
      </div>

      <div
        className={`mx-auto mt-1 h-2.5 rounded-full bg-black/15 blur-[7px] transition-all duration-300 ${
          isHovered ? 'w-32 opacity-35' : 'w-20 opacity-15'
        }`}
      />
    </motion.div>
  );
});

export default RackGarment;
