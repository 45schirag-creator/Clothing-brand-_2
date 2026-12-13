import React, { useState, useEffect } from 'react';

/**
 * Fallback silhouette SVG used ONLY when an external or uploaded image fails to load.
 */
function FallbackGarmentSvg({ silhouette = 'tee', color = '#222222', label = '' }) {
  const isCargo = silhouette === 'cargo';
  return (
    <svg
      viewBox="0 0 260 340"
      className="w-full h-full object-contain select-none"
      aria-label={label}
    >
      <path
        d="M130 22 C130 10, 145 10, 145 21 C145 28, 134 30, 130 35 L130 44"
        fill="none"
        stroke="#52525B"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M130 44 L76 74 Q70 78 78 82 L182 82 Q190 78 184 74 Z"
        fill="#1A1A1A"
      />
      {isCargo ? (
        <path
          d="M84 82 L176 82 L192 295 L146 295 L130 165 L114 295 L68 295 Z"
          fill={color}
          stroke="#11111122"
          strokeWidth="2"
        />
      ) : (
        <path
          d="M96 70 Q130 82 164 70 L216 98 L234 176 L194 186 L184 128 L184 292 L76 292 L76 128 L66 186 L26 176 L44 98 Z"
          fill={color}
          stroke="#11111122"
          strokeWidth="2"
        />
      )}
    </svg>
  );
}

/**
 * Renders studio hanging garment PNG cutouts cleanly without background boxes,
 * applying mix-blend-multiply only for non-PNG external URLs and falling back
 * to a studio silhouette SVG if loading fails.
 */
export default function GarmentVisual({
  src,
  alt,
  cssFilter = 'none',
  silhouette = 'tee',
  colorHex = '#242527',
  className = '',
  imgClassName = '',
  style = {},
  draggable = false,
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div className={`w-full h-full flex items-center justify-center ${className}`} style={style}>
        <FallbackGarmentSvg silhouette={silhouette} color={colorHex} label={alt} />
      </div>
    );
  }

  const isLocalPngCutout = src.toLowerCase().endsWith('.png') && src.startsWith('/images/');

  return (
    <img
      src={src}
      alt={alt}
      draggable={draggable}
      decoding="async"
      onError={() => setHasError(true)}
      className={`${
        isLocalPngCutout ? '' : 'studio-garment-blend'
      } select-none object-contain ${imgClassName} ${className}`}
      style={{
        filter: cssFilter && cssFilter !== 'none' ? cssFilter : undefined,
        ...style,
      }}
    />
  );
}
