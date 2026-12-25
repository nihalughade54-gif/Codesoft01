import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatNumber } from '../currency.js';
import './PriceRangePicker.css';

const PRESETS = [
  { label: 'Under ₹10k', min: 0, max: 10000 },
  { label: '₹10k – ₹35k', min: 10000, max: 35000 },
  { label: '₹35k – ₹80k', min: 35000, max: 80000 },
  { label: '₹80k+', min: 80000, max: 150000 }
];

export default function PriceRangePicker({ bounds, minPrice, maxPrice, onApply }) {
  const minBound = bounds?.min ?? 0;
  const maxBound = bounds?.max ?? 150000;
  const [open, setOpen] = useState(false);
  const [draftMin, setDraftMin] = useState(minPrice ?? minBound);
  const [draftMax, setDraftMax] = useState(maxPrice ?? maxBound);
  const wrapRef = useRef(null);

  useEffect(() => {
    setDraftMin(minPrice ?? minBound);
    setDraftMax(maxPrice ?? maxBound);
  }, [minPrice, maxPrice, minBound, maxBound, open]);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentMin = minPrice ?? minBound;
  const currentMax = maxPrice ?? maxBound;
  const isFiltered = currentMin > minBound || currentMax < maxBound;

  const sliderMin = Math.min(draftMin, draftMax);
  const sliderMax = Math.max(draftMin, draftMax);
  const span = Math.max(1, maxBound - minBound);
  const leftPct = Math.max(0, Math.min(100, ((sliderMin - minBound) / span) * 100));
  const rightPct = Math.max(0, Math.min(100, 100 - ((sliderMax - minBound) / span) * 100));

  function handleApply() {
    const cleanMin = Math.max(minBound, Math.min(Number(draftMin) || minBound, Number(draftMax) || maxBound));
    const cleanMax = Math.min(maxBound, Math.max(Number(draftMin) || minBound, Number(draftMax) || maxBound));
    onApply(cleanMin === minBound ? null : cleanMin, cleanMax === maxBound ? null : cleanMax);
    setOpen(false);
  }

  function handlePreset(preset) {
    const pMin = Math.max(minBound, preset.min);
    const pMax = Math.min(maxBound, preset.max);
    setDraftMin(pMin);
    setDraftMax(pMax);
    onApply(pMin === minBound ? null : pMin, pMax === maxBound ? null : pMax);
    setOpen(false);
  }

  function handleReset() {
    setDraftMin(minBound);
    setDraftMax(maxBound);
    onApply(null, null);
    setOpen(false);
  }

  return (
    <div className="prp-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`prp-trigger ${open ? 'open' : ''} ${isFiltered ? 'filtered' : ''}`}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <div className="prp-label-group">
          <span className="prp-caption">Price range</span>
          <span className="prp-value">
            ₹{formatNumber(currentMin)} - ₹{formatNumber(currentMax)}
          </span>
        </div>
        <ChevronDown size={16} className={`prp-chevron ${open ? 'rotated' : ''}`} />
      </button>

      {open && (
        <div className="prp-popover">
          <div className="prp-inputs">
            <label className="prp-input-box">
              <span>Min (₹)</span>
              <input
                type="number"
                min={minBound}
                max={maxBound}
                step="500"
                value={draftMin}
                onChange={(e) => setDraftMin(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </label>
            <span className="prp-dash">–</span>
            <label className="prp-input-box">
              <span>Max (₹)</span>
              <input
                type="number"
                min={minBound}
                max={maxBound}
                step="500"
                value={draftMax}
                onChange={(e) => setDraftMax(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </label>
          </div>

          <div className="prp-slider-wrap">
            <div className="prp-track" />
            <div
              className="prp-track-fill"
              style={{ left: `${leftPct}%`, right: `${rightPct}%` }}
            />
            <input
              type="range"
              min={minBound}
              max={maxBound}
              step="500"
              value={sliderMin}
              aria-label="Minimum price"
              onChange={(e) => setDraftMin(Math.min(Number(e.target.value), sliderMax - 500))}
            />
            <input
              type="range"
              min={minBound}
              max={maxBound}
              step="500"
              value={sliderMax}
              aria-label="Maximum price"
              onChange={(e) => setDraftMax(Math.max(Number(e.target.value), sliderMin + 500))}
            />
          </div>

          <div className="prp-presets">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className="prp-preset"
                onClick={() => handlePreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="prp-actions">
            <button type="button" className="prp-reset" onClick={handleReset}>
              Reset
            </button>
            <button type="button" className="prp-apply" onClick={handleApply}>
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
