import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Store, MapPin, Star, BadgeCheck } from 'lucide-react';
import { api } from '../api.js';
import ProductCard from '../components/ProductCard.jsx';
import PriceRangePicker from '../components/PriceRangePicker.jsx';
import { formatPrice } from '../currency.js';
import './Home.css';

export default function Home({ search, onSearchChange, category, setCategory }) {
  const [products, setProducts] = useState([]);
  const [facets, setFacets] = useState({
    priceRange: { min: 0, max: 150000 }
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [viewMode, setViewMode] = useState('product'); // 'product' | 'store'
  const [sort, setSort] = useState('reviews');
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    api
      .getProducts({
        category: category === 'All' ? undefined : category,
        minPrice: minPrice ?? undefined,
        maxPrice: maxPrice ?? undefined,
        sort: sort === 'featured' ? undefined : sort,
        search: search.trim() || undefined
      })
      .then((data) => {
        if (!cancelled) {
          setProducts(data.products);
          if (data.facets) setFacets(data.facets);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load products. Is the backend running?');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [category, sort, minPrice, maxPrice, search]);

  function clearAll() {
    setCategory('All');
    setMinPrice(null);
    setMaxPrice(null);
    onSearchChange?.('');
  }

  const stores = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      const name = p.store || p.brand;
      if (!map.has(name)) {
        map.set(name, {
          name,
          city: p.city || 'India',
          officialStore: !!p.officialStore,
          products: [],
          totalSold: 0,
          ratingSum: 0
        });
      }
      const entry = map.get(name);
      entry.products.push(p);
      entry.totalSold += p.sold ?? Math.round(p.reviews * 1.4);
      entry.ratingSum += p.rating;
    }
    return [...map.values()].map((s) => ({
      ...s,
      avgRating: (s.ratingSum / s.products.length).toFixed(1),
      minPrice: Math.min(...s.products.map((x) => x.price))
    }));
  }, [products]);

  return (
    <main className="marketplace-page">
      <div className="container catalog">
        <section className="catalog-main">
          <div className="catalog-toolbar">
            <div className="toolbar-left">
              <div className="view-tabs" role="tablist" aria-label="View mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'product'}
                  className={`view-tab ${viewMode === 'product' ? 'active' : ''}`}
                  onClick={() => setViewMode('product')}
                >
                  Product
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'store'}
                  className={`view-tab ${viewMode === 'store' ? 'active' : ''}`}
                  onClick={() => setViewMode('store')}
                >
                  Store
                </button>
              </div>
            </div>

            <div className="toolbar-right">
              <PriceRangePicker
                bounds={facets.priceRange}
                minPrice={minPrice}
                maxPrice={maxPrice}
                onApply={(nextMin, nextMax) => {
                  setMinPrice(nextMin);
                  setMaxPrice(nextMax);
                }}
              />

              <div className="sort-box">
                <span className="sort-caption">Sort by</span>
                <div className="sort-select-wrap">
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                    aria-label="Sort products"
                  >
                    <option value="reviews">Reviews</option>
                    <option value="sold">Best Selling</option>
                    <option value="discount">Biggest Discount</option>
                    <option value="price-asc">Lowest Price</option>
                    <option value="price-desc">Highest Price</option>
                    <option value="rating">Top Rated</option>
                    <option value="featured">Featured</option>
                  </select>
                  <ChevronDown size={15} className="sort-chevron" />
                </div>
              </div>
            </div>
          </div>

          <div className="results-meta">
            {loading ? (
              <span>Searching catalog…</span>
            ) : viewMode === 'product' ? (
              <p>
                Showing <strong>{products.length.toLocaleString('en-IN')}</strong> Product
                {products.length !== 1 ? 's' : ''}
                {category !== 'All' ? (
                  <>
                    {' '}in <span className="highlight">{category}</span>
                  </>
                ) : null}
                {search.trim() ? (
                  <>
                    {' '}for <span className="highlight">“{search.trim()}”</span>
                  </>
                ) : null}
              </p>
            ) : (
              <p>
                Showing <strong>{stores.length}</strong> Store{stores.length !== 1 ? 's' : ''}
                {search.trim() ? (
                  <>
                    {' '}matching <span className="highlight">“{search.trim()}”</span>
                  </>
                ) : null}
              </p>
            )}
          </div>

          {error && (
            <div className="empty-state">
              <p>Couldn't load products</p>
              <span>{error}</span>
            </div>
          )}

          {!error && !loading && products.length === 0 && (
            <div className="empty-state">
              <p>No products match your search.</p>
              <span>Try widening your price range, picking another category, or clearing the search.</span>
              <button type="button" className="btn btn-primary" onClick={clearAll}>
                Reset search & price
              </button>
            </div>
          )}

          {!error && loading && (
            <div className="product-grid">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="product-skeleton" />
              ))}
            </div>
          )}

          {!error && !loading && products.length > 0 && viewMode === 'product' && (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {!error && !loading && stores.length > 0 && viewMode === 'store' && (
            <div className="store-grid">
              {stores.map((store) => (
                <article className="store-card" key={store.name}>
                  <div className="store-card-head">
                    <span className="store-avatar">
                      <Store size={20} />
                    </span>
                    <div className="store-info">
                      <h4>
                        {store.name}
                        {store.officialStore && <BadgeCheck size={15} className="store-verified" />}
                      </h4>
                      <p>
                        <MapPin size={12} /> {store.city} · <Star size={12} fill="#f59e0b" stroke="none" /> {store.avgRating}
                      </p>
                    </div>
                  </div>
                  <div className="store-thumbs">
                    {store.products.slice(0, 3).map((item) => (
                      <img
                        key={item.id}
                        src={item.image || `/products/${item.seed}.png`}
                        alt={item.name}
                      />
                    ))}
                  </div>
                  <div className="store-card-foot">
                    <span>
                      {store.products.length} product{store.products.length !== 1 ? 's' : ''} · From{' '}
                      <strong>{formatPrice(store.minPrice)}</strong>
                    </span>
                    <button
                      type="button"
                      className="store-visit-btn"
                      onClick={() => {
                        onSearchChange?.(store.name);
                        setViewMode('product');
                      }}
                    >
                      View items
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
