import { useState } from 'react';
import { ChevronDown, Check, X, Star, BadgeCheck, Flame, Tag, Sparkles } from 'lucide-react';
import './FilterSidebar.css';

function FilterSection({ title, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-section">
      <button
        type="button"
        className="filter-section-head"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{title}</span>
        <ChevronDown size={15} className={open ? '' : 'collapsed'} />
      </button>
      {open && <div className="filter-section-body">{children}</div>}
    </div>
  );
}

function CheckboxRow({ checked, onChange, count, children }) {
  return (
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className={`custom-check ${checked ? 'checked' : ''}`}>
        {checked && <Check size={12} strokeWidth={3} />}
      </span>
      <span className="check-label">{children}</span>
      {typeof count === 'number' && <span className="filter-count">{count}</span>}
    </label>
  );
}

const RATING_OPTIONS = [
  { value: 4.5, label: '4.5 & up', stars: 5 },
  { value: 4, label: '4.0 & up', stars: 4 }
];

const DISCOUNT_OPTIONS = [
  { value: 10, label: '10% off or more' },
  { value: 15, label: '15% off or more' },
  { value: 20, label: '20% off or more' }
];

export default function FilterSidebar({
  facets,
  category,
  setCategory,
  selectedBrands,
  toggleBrand,
  clearBrands,
  minRating,
  setMinRating,
  minDiscount,
  setMinDiscount,
  selectedTags,
  toggleTag,
  officialStore,
  setOfficialStore,
  hasPriceFilter,
  clearPriceFilter,
  clearAll
}) {
  const [showAllBrands, setShowAllBrands] = useState(false);

  const categories = facets?.categories || [];
  const brands = facets?.brands || [];
  const visibleBrands = showAllBrands ? brands : brands.slice(0, 6);

  const activeChips = [];
  if (category !== 'All') {
    activeChips.push({ key: 'category', label: category, onRemove: () => setCategory('All') });
  }
  if (selectedBrands.length > 0) {
    activeChips.push({
      key: 'brand',
      label: selectedBrands.length === 1 ? selectedBrands[0] : `Brand (${selectedBrands.length})`,
      onRemove: clearBrands
    });
  }
  if (hasPriceFilter) {
    activeChips.push({ key: 'price', label: 'Price', onRemove: clearPriceFilter });
  }
  if (minRating) {
    activeChips.push({ key: 'rating', label: `${minRating}★+`, onRemove: () => setMinRating(null) });
  }
  if (minDiscount) {
    activeChips.push({ key: 'discount', label: `${minDiscount}%+ off`, onRemove: () => setMinDiscount(null) });
  }
  if (selectedTags.length > 0) {
    selectedTags.forEach((tag) =>
      activeChips.push({ key: `tag-${tag}`, label: tag, onRemove: () => toggleTag(tag) })
    );
  }
  if (officialStore) {
    activeChips.push({ key: 'official', label: 'Official Store', onRemove: () => setOfficialStore(false) });
  }

  return (
    <aside className="filters" aria-label="Product filters">
      <div className="filter-top">
        <h3>Filters</h3>
        {activeChips.length > 0 && (
          <button type="button" className="clear-all-btn" onClick={clearAll}>
            Clear all
          </button>
        )}
      </div>

      {activeChips.length > 0 && (
        <div className="active-chips">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="active-chip"
              onClick={chip.onRemove}
              title={`Remove ${chip.label} filter`}
            >
              <span>{chip.label}</span>
              <X size={12} strokeWidth={2.5} />
            </button>
          ))}
        </div>
      )}

      <FilterSection title="DEPARTMENT">
        <div className="cat-list">
          {categories.map((cat) => {
            const name = typeof cat === 'string' ? cat : cat.name;
            const count = typeof cat === 'object' ? cat.count : undefined;
            const active = category === name;
            return (
              <button
                key={name}
                type="button"
                className={`cat-filter-btn ${active ? 'active' : ''}`}
                onClick={() => setCategory(name)}
              >
                <span>{name === 'All' ? 'All Departments' : name}</span>
                {typeof count === 'number' && <span className="filter-count">{count}</span>}
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="BRAND">
        <div className="check-list">
          {visibleBrands.map((b) => {
            const name = typeof b === 'string' ? b : b.name;
            const count = typeof b === 'object' ? b.count : undefined;
            return (
              <CheckboxRow
                key={name}
                checked={selectedBrands.includes(name)}
                onChange={() => toggleBrand(name)}
                count={count}
              >
                {name}
              </CheckboxRow>
            );
          })}
        </div>
        {brands.length > 6 && (
          <button
            type="button"
            className="see-more-btn"
            onClick={() => setShowAllBrands((v) => !v)}
          >
            {showAllBrands ? 'Show less' : `See all ${brands.length} brands`}
          </button>
        )}
      </FilterSection>

      <FilterSection title="CUSTOMER RATING">
        <div className="rating-list">
          {RATING_OPTIONS.map((opt) => {
            const active = minRating === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                className={`rating-filter-btn ${active ? 'active' : ''}`}
                onClick={() => setMinRating(active ? null : opt.value)}
              >
                <span className="rating-stars">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={13}
                      fill={i < opt.stars ? '#f59e0b' : '#e5e7eb'}
                      stroke="none"
                    />
                  ))}
                </span>
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </FilterSection>

      <FilterSection title="DISCOUNT">
        <div className="check-list">
          {DISCOUNT_OPTIONS.map((opt) => (
            <CheckboxRow
              key={opt.value}
              checked={minDiscount === opt.value}
              onChange={() => setMinDiscount(minDiscount === opt.value ? null : opt.value)}
            >
              {opt.label}
            </CheckboxRow>
          ))}
        </div>
      </FilterSection>

      <FilterSection title="DEALS & HIGHLIGHTS">
        <div className="check-list">
          <CheckboxRow
            checked={selectedTags.includes('Bestseller')}
            onChange={() => toggleTag('Bestseller')}
          >
            <span className="highlight-item">
              <Flame size={14} className="hl-hot" />
              <span>Bestsellers</span>
            </span>
          </CheckboxRow>

          <CheckboxRow
            checked={selectedTags.includes('Sale')}
            onChange={() => toggleTag('Sale')}
          >
            <span className="highlight-item">
              <Tag size={14} className="hl-sale" />
              <span>On Sale</span>
            </span>
          </CheckboxRow>

          <CheckboxRow
            checked={selectedTags.includes('New')}
            onChange={() => toggleTag('New')}
          >
            <span className="highlight-item">
              <Sparkles size={14} className="hl-new" />
              <span>New Arrivals</span>
            </span>
          </CheckboxRow>

          <CheckboxRow
            checked={officialStore}
            onChange={() => setOfficialStore(!officialStore)}
          >
            <span className="highlight-item">
              <BadgeCheck size={14} className="hl-verified" />
              <span>Official Brand Store</span>
            </span>
          </CheckboxRow>
        </div>
      </FilterSection>
    </aside>
  );
}
