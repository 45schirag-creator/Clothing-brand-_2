import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Ruler, Sparkles, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

const SIZE_CHART_DATA = [
  { size: 'XS', chestIn: 40, lengthIn: 26.5 },
  { size: 'S', chestIn: 42, lengthIn: 27.5 },
  { size: 'M', chestIn: 44, lengthIn: 28.5 },
  { size: 'L', chestIn: 46, lengthIn: 29.5 },
  { size: 'XL', chestIn: 48, lengthIn: 30.5 },
  { size: 'XXL', chestIn: 50, lengthIn: 31.5 },
];

export default function SizeFinderModal({ isOpen, onClose, onApplySize, productName }) {
  const { brandConfig } = useStore();

  const [heightUnit, setHeightUnit] = useState('ft');
  const [feet, setFeet] = useState(5);
  const [inches, setInches] = useState(9);
  const [cm, setCm] = useState(175);
  const [weightKg, setWeightKg] = useState(70);
  const [fitPreference, setFitPreference] = useState('Boxy');
  const [chartUnit, setChartUnit] = useState('IN');

  const heightCm = useMemo(() => {
    if (heightUnit === 'cm') return Number(cm) || 170;
    return Math.round(((Number(feet) || 5) * 12 + (Number(inches) || 0)) * 2.54);
  }, [heightUnit, feet, inches, cm]);

  const recommendation = useMemo(() => {
    const w = Number(weightKg) || 68;
    // Composite sizing score calibrated for Indian streetwear proportions
    let score = (heightCm - 155) * 0.45 + (w - 50) * 0.85;
    if (fitPreference === 'Oversized') score += 6;
    if (fitPreference === 'Regular') score -= 5;

    let size = 'M';
    if (score < 12) size = 'XS';
    else if (score < 21) size = 'S';
    else if (score < 32) size = 'M';
    else if (score < 42) size = 'L';
    else if (score < 52) size = 'XL';
    else size = 'XXL';

    const notes = {
      Regular: 'Closer shoulder line with clean studio drape.',
      Boxy: 'Signature relaxed shoulder width with structured cropped/standard length.',
      Oversized: 'Generous drop-shoulder silhouette for maximum street volume.',
    };

    return {
      size,
      note: notes[fitPreference] || notes.Boxy,
    };
  }, [heightCm, weightKg, fitPreference]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Find My Size"
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl bg-studio border border-hairline shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline bg-white/70">
          <div className="flex items-center gap-2.5">
            <Ruler className="w-4 h-4 text-ink" strokeWidth={1.5} />
            <h3 className="font-display font-bold text-sm uppercase tracking-[0.14em]">
              FIND MY SIZE — {productName}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-ink hover:opacity-60"
            aria-label="Close size finder"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Interactive Calculator */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Height */}
            <div className="p-4 bg-white border border-hairline space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                  HEIGHT
                </span>
                <div className="inline-flex border border-hairline text-[10px] font-mono">
                  <button
                    type="button"
                    onClick={() => setHeightUnit('ft')}
                    className={`px-2 py-0.5 ${heightUnit === 'ft' ? 'bg-ink text-studio' : 'bg-white text-ink'}`}
                  >
                    FT/IN
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeightUnit('cm')}
                    className={`px-2 py-0.5 ${heightUnit === 'cm' ? 'bg-ink text-studio' : 'bg-white text-ink'}`}
                  >
                    CM
                  </button>
                </div>
              </div>

              {heightUnit === 'ft' ? (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-mono text-[10px] text-muted mb-1">FEET</label>
                    <input
                      type="number"
                      min={4}
                      max={7}
                      value={feet}
                      onChange={(e) => setFeet(e.target.value)}
                      className="w-full px-3 py-2 border border-hairline font-mono text-sm bg-studio focus:outline-none focus:border-ink"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] text-muted mb-1">INCHES</label>
                    <input
                      type="number"
                      min={0}
                      max={11}
                      value={inches}
                      onChange={(e) => setInches(e.target.value)}
                      className="w-full px-3 py-2 border border-hairline font-mono text-sm bg-studio focus:outline-none focus:border-ink"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block font-mono text-[10px] text-muted mb-1">CENTIMETERS</label>
                  <input
                    type="number"
                    min={140}
                    max={215}
                    value={cm}
                    onChange={(e) => setCm(e.target.value)}
                    className="w-full px-3 py-2 border border-hairline font-mono text-sm bg-studio focus:outline-none focus:border-ink"
                  />
                </div>
              )}
            </div>

            {/* Weight */}
            <div className="p-4 bg-white border border-hairline space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                  WEIGHT (KG)
                </span>
                <span className="font-mono text-sm font-bold text-ink">{weightKg} kg</span>
              </div>
              <input
                type="range"
                min={42}
                max={120}
                value={weightKg}
                onChange={(e) => setWeightKg(Number(e.target.value))}
                className="w-full accent-ink cursor-pointer"
              />
              <div className="flex justify-between font-mono text-[10px] text-muted">
                <span>42 kg</span>
                <span>80 kg</span>
                <span>120 kg</span>
              </div>
            </div>
          </div>

          {/* Fit Preference */}
          <div className="space-y-2">
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
              FIT PREFERENCE
            </span>
            <div className="grid grid-cols-3 gap-2">
              {['Regular', 'Boxy', 'Oversized'].map((fit) => {
                const active = fitPreference === fit;
                return (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => setFitPreference(fit)}
                    className={`py-2.5 border font-mono text-xs uppercase tracking-widest transition-colors ${
                      active
                        ? 'border-ink bg-ink text-studio'
                        : 'border-hairline bg-white text-ink hover:border-ink/50'
                    }`}
                  >
                    {fit}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Instant Recommendation Result */}
          <div className="p-4 border border-ink bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-muted">
                <Sparkles
                  className="w-3.5 h-3.5"
                  style={{ color: brandConfig.accentColor }}
                  strokeWidth={1.75}
                />
                <span>RECOMMENDED STUDIO SIZE ({heightCm} cm / {weightKg} kg)</span>
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-display font-extrabold text-3xl text-ink">
                  SIZE {recommendation.size}
                </span>
                <span className="text-xs text-muted">{recommendation.note}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onApplySize(recommendation.size);
                onClose();
              }}
              className="shrink-0 px-5 py-3 bg-ink text-studio font-mono text-xs uppercase tracking-widest hover:opacity-90"
            >
              SELECT SIZE {recommendation.size}
            </button>
          </div>

          {/* Indian Garment Measurement Chart */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-widest text-muted">
                INDIAN GARMENT SIZE CHART (FINISHED MEASUREMENTS)
              </span>
              <div className="inline-flex border border-hairline text-[10px] font-mono">
                {['IN', 'CM'].map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => setChartUnit(unit)}
                    className={`px-2.5 py-1 ${
                      chartUnit === unit ? 'bg-ink text-studio' : 'bg-white text-ink'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            <div className="border border-hairline bg-white overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-hairline bg-studio text-muted uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">SIZE</th>
                    <th className="py-2.5 px-4">CHEST ({chartUnit})</th>
                    <th className="py-2.5 px-4">LENGTH ({chartUnit})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-hairline">
                  {SIZE_CHART_DATA.map((row) => {
                    const chest =
                      chartUnit === 'IN' ? `${row.chestIn}"` : `${Math.round(row.chestIn * 2.54)} cm`;
                    const len =
                      chartUnit === 'IN'
                        ? `${row.lengthIn}"`
                        : `${Math.round(row.lengthIn * 2.54)} cm`;
                    const isRec = row.size === recommendation.size;
                    return (
                      <tr
                        key={row.size}
                        className={isRec ? 'bg-accent/15 font-semibold' : ''}
                      >
                        <td className="py-2 px-4">
                          {row.size} {isRec && '← BEST FIT'}
                        </td>
                        <td className="py-2 px-4">{chest}</td>
                        <td className="py-2 px-4">{len}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
