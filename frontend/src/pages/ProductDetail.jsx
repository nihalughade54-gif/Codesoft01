import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Star, Minus, Plus, ShieldCheck, Truck, MapPin, BadgeCheck, ArrowLeft, ShoppingCart, Check } from 'lucide-react';
import { api } from '../api.js';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, FREE_SHIPPING_OVER, getDiscountPercent } from '../currency.js';
import './ProductDetail.css';

export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const { addItem } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    api
      .getProduct(id)
      .then((data) => setProduct(data.product))
      .catch(() => setNotFound(true));
  }, [id]);

  if (notFound) {
    return (
      <div className="container not-found">
        <h2>Product not found</h2>
        <Link to="/" className="btn btn-primary">Back to marketplace</Link>
      </div>
    );
  }

  if (!product) return null;

  const discount = getDiscountPercent(product.price, product.originalPrice);

  function handleAdd() {
    addItem(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <main className="pd-page">
      <div className="container pd-container">
        <Link to="/" className="pd-back">
          <ArrowLeft size={16} /> Back to products
        </Link>

        <div className="product-detail card">
          <div className="pd-media">
            <img src={product.image || `/products/${product.seed}.png`} alt={product.name} />
            {product.tag && <span className="badge badge-accent pd-tag">{product.tag}</span>}
          </div>

          <div className="pd-info">
            <div className="pd-meta-row">
              <span className="product-brand">{product.brand}</span>
              {product.condition && <span className="badge badge-neutral">{product.condition}</span>}
              {product.color && <span className="badge badge-neutral">{product.color}</span>}
            </div>

            <h1>{product.name}</h1>

            <div className="pd-rating-row">
              <span className="pd-stars">
                <Star size={15} fill="#f59e0b" stroke="none" />
                <strong>{product.rating}</strong>
              </span>
              <span className="product-reviews">{product.reviews.toLocaleString('en-IN')} reviews</span>
              <span className="pd-dot">•</span>
              <span className="product-reviews">
                {(product.sold ?? Math.round(product.reviews * 1.4)).toLocaleString('en-IN')} sold
              </span>
            </div>

            <div className="pd-price-box">
              <span className="pd-price">{formatPrice(product.price)}</span>
              {discount > 0 && (
                <>
                  <span className="pd-discount">{discount}% OFF</span>
                  <span className="pd-original">{formatPrice(product.originalPrice)}</span>
                </>
              )}
            </div>

            <p className="pd-description">{product.description}</p>

            <div className="pd-store-chip">
              <MapPin size={15} className="pd-pin" />
              <strong>{product.store || product.brand}</strong>
              {product.officialStore && <BadgeCheck size={15} className="pd-verified" />}
              {product.city && <span className="pd-city">| {product.city}</span>}
            </div>

            <div className="pd-purchase">
              <div className="qty-control large">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity">
                  <Minus size={14} />
                </button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
                  <Plus size={14} />
                </button>
              </div>
              <button className={`btn btn-primary pd-add ${added ? 'added' : ''}`} onClick={handleAdd}>
                {added ? <><Check size={16} /> Added to cart</> : <><ShoppingCart size={16} /> Add to cart</>}
              </button>
            </div>

            <div className="pd-perks">
              <div><Truck size={16} /> Free shipping on orders over {formatPrice(FREE_SHIPPING_OVER)}</div>
              <div><ShieldCheck size={16} /> 2-year warranty included</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
