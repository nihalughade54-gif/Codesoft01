import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  User,
  LogOut,
  Package,
  ChevronDown,
  X,
  ShoppingCart,
  LogIn,
  Search
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import './Navbar.css';

const QUICK_SEARCHES = ['Sony', 'iPhone', 'MacBook', 'Nike', 'Audio', 'PlayStation'];

export default function Navbar({ search, onSearchChange, categories = [], category = 'All', onCategoryChange }) {
  const { count, setIsOpen } = useCart();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [draft, setDraft] = useState(search);
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const catRef = useRef(null);

  useEffect(() => {
    setDraft(search);
  }, [search]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function ensureHome() {
    if (location.pathname !== '/') navigate('/');
  }

  function submitSearch(e) {
    if (e) e.preventDefault();
    onSearchChange(draft);
    ensureHome();
  }

  function handleQuickSearch(term) {
    setDraft(term);
    onSearchChange(term);
    ensureHome();
  }

  function handleClear() {
    setDraft('');
    onSearchChange('');
  }

  function handlePickCategory(cat) {
    onCategoryChange?.(cat);
    setCatOpen(false);
    ensureHome();
  }

  const displayName = user ? user.name : 'Account';
  const initials = user
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : null;

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link
          to="/"
          className="brand"
          onClick={() => {
            setDraft('');
            onSearchChange('');
            onCategoryChange?.('All');
          }}
        >
          <span className="brand-mark">
            <ShoppingBag size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-name">SHOPNEST</span>
        </Link>

        <div className="search-section">
          <form className="search-bar-wrap" onSubmit={submitSearch}>
            <div className="search-bar">
              <div className="cat-dropdown-wrap" ref={catRef}>
                <button
                  type="button"
                  className="cat-trigger"
                  onClick={() => setCatOpen((v) => !v)}
                  aria-haspopup="listbox"
                  aria-expanded={catOpen}
                >
                  <span>{category === 'All' ? 'CATEGORY' : category.toUpperCase()}</span>
                  <ChevronDown size={14} className={catOpen ? 'rotated' : ''} />
                </button>
                {catOpen && (
                  <div className="cat-menu" role="listbox">
                    {categories.map((cat) => (
                      <button
                        type="button"
                        key={cat}
                        role="option"
                        aria-selected={category === cat}
                        className={`cat-menu-item ${category === cat ? 'active' : ''}`}
                        onClick={() => handlePickCategory(cat)}
                      >
                        {cat === 'All' ? 'All Categories' : cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <span className="search-divider" aria-hidden="true" />

              <input
                type="text"
                placeholder="Search products, brands, stores…"
                value={draft}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraft(val);
                  onSearchChange(val);
                  if (location.pathname !== '/' && val.trim().length > 0) navigate('/');
                }}
                aria-label="Search products"
              />

              {draft && (
                <button
                  type="button"
                  className="search-clear"
                  onClick={handleClear}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button type="submit" className="search-submit">
              <Search size={15} className="search-submit-icon" />
              <span>Search</span>
            </button>
          </form>

          <div className="quick-links" aria-label="Popular searches">
            {QUICK_SEARCHES.map((term, idx) => (
              <span key={term} className="quick-link-item">
                {idx > 0 && <span className="quick-sep">|</span>}
                <button
                  type="button"
                  className={search.toLowerCase() === term.toLowerCase() ? 'active' : ''}
                  onClick={() => handleQuickSearch(term)}
                >
                  {term}
                </button>
              </span>
            ))}
          </div>
        </div>

        <nav className="nav-actions">
          <button
            className="mobile-cart-btn"
            onClick={() => setIsOpen(true)}
            aria-label="Open cart"
          >
            <ShoppingCart size={20} />
            {count > 0 && <span className="pill-badge">{count}</span>}
          </button>

          <div className="profile-menu-wrap" ref={menuRef}>
            <button
              type="button"
              className={`profile-pill ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Account menu"
            >
              <span className="profile-avatar">
                {initials || <User size={15} strokeWidth={2.2} />}
              </span>
              <span className="profile-name">{displayName}</span>
              <ChevronDown size={15} className={`profile-chevron ${menuOpen ? 'rotated' : ''}`} />
              {count > 0 && <span className="profile-dot" aria-hidden="true" />}
            </button>

            {menuOpen && (
              <div className="profile-dropdown">
                {user ? (
                  <>
                    <div className="profile-dropdown-header">
                      <span className="pdh-name">{user.name}</span>
                      <span className="pdh-email">{user.email}</span>
                    </div>
                    <Link
                      to="/orders"
                      className="dropdown-item"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Package size={16} />
                      <span>My Orders</span>
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/login"
                    className="dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <LogIn size={16} />
                    <span>Sign In / Register</span>
                  </Link>
                )}

                <button
                  type="button"
                  className="dropdown-item"
                  onClick={() => {
                    setMenuOpen(false);
                    setIsOpen(true);
                  }}
                >
                  <ShoppingCart size={16} />
                  <span>My Cart</span>
                  {count > 0 && <span className="dropdown-badge">{count}</span>}
                </button>

                {user && (
                  <>
                    <div className="dropdown-sep" />
                    <button
                      type="button"
                      className="dropdown-item danger"
                      onClick={() => {
                        logout();
                        setMenuOpen(false);
                        navigate('/');
                      }}
                    >
                      <LogOut size={16} />
                      <span>Sign out</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
