import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, MapPin, Check, BadgeCheck } from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice, getDiscountPercent } from '../currency.js';
import './ProductCard.css';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const discount = getDiscountPercent(product.price, product.originalPrice);
  const fullStars = Math.round(product.rating);

  function handleAdd(e) {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <article className="product-card">
      <Link to={`/product/${product.id}`} className="product-media">
        <img
          src={product.image || `/products/${product.seed}.png`}
          alt={product.name}
          loading="lazy"
        />
        {product.tag && (
          <span
            className={`product-tag ${
              product.tag === 'Sale' ? 'tag-sale' : product.tag === 'New' ? 'tag-new' : 'tag-hot'
            }`}
          >
            {product.tag}
          </span>
        )}
      </Link>

      <div className="product-body">
        <Link to={`/product/${product.id}`} className="product-name">
          {product.name}
        </Link>

        <div className="product-rating">
          <span className="stars" aria-label={`Rated ${product.rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={13}
                fill={i < fullStars ? '#f59e0b' : '#e5e7eb'}
                stroke="none"
              />
            ))}
          </span>
          <span className="product-reviews">
            {product.reviews.toLocaleString('en-IN')} Reviews
          </span>
        </div>

        <div className="product-store">
          <MapPin size={12} className="store-pin" />
          <span className="store-name">
            {product.store || product.brand}
            {product.officialStore && <BadgeCheck size={12} className="store-verified" />}
          </span>
          {product.city && (
            <>
              <span className="store-sep">|</span>
              <span className="store-city">{product.city}</span>
            </>
          )}
        </div>

        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {discount > 0 && (
            <>
              <span className="discount-badge">{discount}%</span>
              <span className="product-original">{formatPrice(product.originalPrice)}</span>
            </>
          )}
        </div>

        <p className="product-sold">
          {(product.sold ?? Math.round(product.reviews * 1.4)).toLocaleString('en-IN')} sold
        </p>

        <div className="product-cta-wrap">
          <button
            type="button"
            className={`card-add-btn ${justAdded ? 'added' : ''}`}
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
          >
            {justAdded ? (
              <>
                <Check size={15} strokeWidth={2.5} />
                <span>Added to cart</span>
              </>
            ) : (
              <>
                <ShoppingCart size={15} strokeWidth={2.2} />
                <span>Add to cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
