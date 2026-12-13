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
  const isCompactRack = totalCount > 6;

  // Spread neighbors smoothly outward along the rod when any garment is hovered
  let shiftX = 0;
  if (hasAnyHovered && !isHovered) {
    const distance = index - hoveredIndex;
    const direction = distance < 0 ? -1 : 1;
    const magnitude = Math.max(12, (isCompactRack ? 30 : 40) - Math.abs(distance) * 7);
    shiftX = direction * magnitude;
  }

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={{
        opacity: hasAnyHovered ? (isHovered ? 1 : 0.78) : 0.98,
        x: shiftX,
        y: isHovered ? -4 : 0,
        scale: isHovered ? 1.12 : 0.94,
        rotateY: isHovered ? 0 : -38,
      }}
      transition={{
        type: 'spring',
        stiffness: 280,
        damping: 26,
        mass: 0.85,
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
        marginLeft: index === 0 ? '0px' : isCompactRack ? '-22px' : '-12px',
        marginRight: isCompactRack ? '-8px' : '-4px',
      }}
      className="relative preserve-3d will-change-transform cursor-pointer select-none outline-none focus-visible:ring-1 focus-visible:ring-ink group"
    >
      <div
        className={`relative flex items-start justify-center ${
          isCompactRack
            ? 'w-[144px] lg:w-[166px] xl:w-[184px] h-[220px] lg:h-[260px] xl:h-[290px]'
            : 'w-[160px] lg:w-[192px] xl:w-[214px] h-[240px] lg:h-[290px] xl:h-[318px]'
        }`}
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
          className="w-full h-full"
        />

        {product.isNewDrop && isHovered && (
          <span className="absolute bottom-3 left-1/2 -translate-x-1/2 px-2 py-0.5 text-[9px] font-mono font-bold uppercase tracking-widest bg-ink text-accent whitespace-nowrap pointer-events-none">
            NEW DROP
          </span>
        )}
      </div>

      <div
        className={`mx-auto mt-1 h-2.5 rounded-full bg-black/15 blur-[6px] transition-opacity duration-200 pointer-events-none ${
          isHovered ? 'w-32 opacity-35' : 'w-20 opacity-15'
        }`}
      />
    </motion.div>
  );
});

export default RackGarment;
