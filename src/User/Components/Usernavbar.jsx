// src/components/UserNavbar.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, NavLink, useLocation } from 'react-router-dom';
import { Search, Heart, ShoppingCart, User, LogOut, X, Menu, ChevronDown, Leaf, LayoutGrid } from 'lucide-react';
import AuthModal from '../Pages/UserLogin';
import { fetchCart, fetchWishlist } from '../utils/cartWishlist';
import CartDrawer from '../Components/Cartdrawer';

const API_BASEA = import.meta.env.VITE_API_URL;
const LOGO_SRC = '/UserLogo.png';
const BRAND_NAME = 'Goldfruit';
const BRAND_TAGLINE = 'A fresh way of life';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Categories', to: '/', scrollTo: 'feature-categories' },
  { label: 'Products', to: '/user/product' },
  { label: 'Most Popular', to: '/', scrollTo: 'popular-product' },
  { label: 'Contact', to: '/user/contect' },
  { label: 'Blogs', to: '/user/blog' },
];

// ─── Styles ───────────────────────────────────────────────────────────────────
const NavStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&display=swap');

    .gf-navbar, .gf-navbar * { box-sizing: border-box; }
    .gf-navbar {
      font-family: 'Poppins', 'Segoe UI', system-ui, sans-serif;
      position: sticky; top: 0; z-index: 1000; width: 100%;
    }
    .gf-navbar button { font-family: inherit; }

    .gf-desktop { display: block; position: relative; }
    .gf-mobile { display: none; position: relative; }

    /* ── Top strip ── */
    .gf-strip { background: linear-gradient(90deg, #0b4aa2 0%, #1e7ce0 60%, #2aa7e8 100%); color: #fff; font-size: 12px; }
    .gf-strip-inner { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 6px 32px; }
    .gf-tag { font-family: 'Brush Script MT', 'Segoe Script', cursive; font-size: 18px; color: #d9f5c4; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
    .gf-strip-right { display: flex; gap: 8px; flex-shrink: 0; }
    .gf-sel {
      display: flex; align-items: center; gap: 6px; background: rgba(255,255,255,.14);
      border: 1px solid rgba(255,255,255,.35); color: #fff; border-radius: 999px;
      padding: 4px 12px; font-size: 12px; font-weight: 600; cursor: pointer; transition: background .2s; font-family: inherit;
    }
    .gf-sel:hover { background: rgba(255,255,255,.26); }

    /* ── Main bar ── */
    .gf-main {
      background: #fff; padding: 12px 32px; display: flex; align-items: center; gap: 22px;
      box-shadow: 0 8px 24px rgba(11,74,162,.10); position: relative; z-index: 1001;
    }
    .gf-brand { display: flex; align-items: center; gap: 10px; cursor: pointer; flex-shrink: 0; }
    .gf-brand img { height: 52px; width: auto; object-fit: contain; }
    .gf-brand-name { font-weight: 800; font-size: 24px; color: #0b4aa2; letter-spacing: -.4px; line-height: 1; }
    .gf-brand-sub { font-family: 'Brush Script MT', cursive; color: #3c9a1e; font-size: 15px; margin-top: 2px; }

    .gf-catwrap { position: relative; flex-shrink: 0; }
    .gf-cat-btn {
      display: flex; align-items: center; gap: 8px; background: linear-gradient(135deg, #5fb51f, #2f9a1f);
      color: #fff; border: none; border-radius: 999px; padding: 10px 18px; font-size: 14px; font-weight: 600;
      cursor: pointer; white-space: nowrap; min-width: 180px; font-family: inherit;
      box-shadow: 0 6px 16px rgba(47,154,31,.28); transition: transform .15s, box-shadow .15s;
    }
    .gf-cat-btn:hover { transform: translateY(-1px); box-shadow: 0 10px 22px rgba(47,154,31,.35); }

    .gf-search-wrap { flex: 1; max-width: 560px; margin: 0 auto; position: relative; min-width: 0; }
    .gf-search {
      display: flex; align-items: center; background: #f2f7ff; border: 1.5px solid #d6e6fb;
      border-radius: 999px; padding: 4px 4px 4px 16px; transition: border-color .2s, box-shadow .2s, background .2s;
    }
    .gf-search:focus-within { background: #fff; border-color: #1e7ce0; box-shadow: 0 0 0 4px rgba(30,124,224,.13); }
    .gf-search input {
      flex: 1; border: none; background: transparent; outline: none; font-size: 14px; color: #1f2937;
      padding: 8px 6px; min-width: 0; font-family: inherit;
    }
    .gf-search input::placeholder { color: #94a3b8; }
    .gf-search-clear { background: none; border: none; cursor: pointer; color: #94a3b8; padding: 4px; display: flex; align-items: center; }
    .gf-search-btn {
      background: linear-gradient(135deg, #1e7ce0, #0b4aa2); color: #fff; border: none; border-radius: 999px;
      width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;
      cursor: pointer; flex-shrink: 0; transition: transform .15s;
    }
    .gf-search-btn:hover { transform: scale(1.05); }

    .gf-actions { display: flex; align-items: center; gap: 14px; flex-shrink: 0; }
    .gf-action {
      display: flex; flex-direction: column; align-items: center; gap: 2px; background: none; border: none;
      cursor: pointer; color: #0b4aa2; font-size: 11.5px; font-weight: 600; padding: 4px 6px; border-radius: 10px;
      transition: color .15s, background .15s; position: relative; font-family: inherit;
    }
    .gf-action:hover { color: #3c9a1e; background: #f1f9ec; }
    .gf-icon-wrap { position: relative; display: inline-flex; }
    .gf-badge {
      position: absolute; top: -7px; right: -9px; background: #f0a202; color: #fff; font-size: 10px; font-weight: 800;
      min-width: 18px; height: 18px; border-radius: 9px; display: flex; align-items: center; justify-content: center; padding: 0 4px;
    }
    .gf-login-btn {
      background: linear-gradient(135deg, #5fb51f, #2f9a1f); color: #fff; border: none; border-radius: 999px;
      padding: 10px 24px; font-size: 14px; font-weight: 700; cursor: pointer; white-space: nowrap; font-family: inherit;
      box-shadow: 0 6px 16px rgba(47,154,31,.28);
    }
    .gf-login-btn:hover { filter: brightness(1.05); }
    .gf-avatar {
      width: 42px; height: 42px; border-radius: 50%; background: #eaf3ff; border: 2px solid #1e7ce0; color: #0b4aa2;
      display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0;
    }
    .gf-avatar-btn { background: none; border: none; padding: 0; cursor: pointer; }
    .gf-menuwrap { position: relative; }

    /* ── Nav row ── */
    .gf-nav-row { background: #f3faf0; border-top: 1px solid #e3f1da; border-bottom: 3px solid #1e7ce0; padding: 8px 32px; position: relative; z-index: 1000; }
    .gf-nav { display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none; }
    .gf-nav::-webkit-scrollbar { display: none; }
    .gf-navlink {
      font-size: 14px; font-weight: 600; color: #1f3b63; text-decoration: none; padding: 7px 14px; border-radius: 999px;
      border: none; background: transparent; cursor: pointer; white-space: nowrap; flex-shrink: 0;
      transition: background .15s, color .15s; font-family: inherit;
    }
    .gf-navlink:hover { background: #fff; color: #1e7ce0; box-shadow: 0 2px 8px rgba(30,124,224,.15); }
    .gf-navlink.active { background: #1e7ce0; color: #fff; box-shadow: 0 4px 12px rgba(30,124,224,.3); }

    /* ── Dropdowns (z-index high so they sit above page content) ── */
    .gf-drop {
      position: absolute; top: calc(100% + 10px); background: #fff; border: 1px solid #e3eefc; border-radius: 16px;
      box-shadow: 0 16px 40px rgba(11,74,162,.16); overflow: hidden; animation: gfDropIn .18s ease; z-index: 2000;
    }
    @keyframes gfDropIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes gfSpin { to { transform: rotate(360deg); } }
    .gf-catdrop { left: 0; width: 240px; }
    .gf-usermenu { right: 0; width: 180px; padding: 6px 0; }
    .gf-menu-item {
      width: 100%; text-align: left; padding: 10px 16px; font-size: 13px; font-weight: 600; color: #1f3b63;
      background: none; border: none; cursor: pointer; display: flex; align-items: center; gap: 8px; font-family: inherit;
    }
    .gf-menu-item:hover { background: #f1f9ec; }
    .gf-menu-item.danger { color: #dc2626; }
    .gf-menu-item.danger:hover { background: #fef2f2; }
    .gf-menu-sep { height: 1px; background: #eef2f7; margin: 4px 0; }
    .gf-cat-item {
      width: 100%; text-align: left; padding: 9px 16px; border: none; background: transparent; cursor: pointer;
      display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 600; color: #1f3b63; font-family: inherit; transition: background .15s;
    }
    .gf-cat-item:hover { background: #f1f9ec; color: #2f9a1f; }

    /* Suggestions */
    .gf-suggest-drop { left: 0; right: 0; max-height: 70vh; overflow-y: auto; }
    .sg-nav-item {
      display: flex; align-items: center; gap: 10px; padding: 9px 14px; cursor: pointer; transition: background .12s;
      border: none; background: transparent; width: 100%; text-align: left; font-family: inherit;
    }
    .sg-nav-item:hover, .sg-nav-item.active { background: #eef6ff; }
    .sg-label { font-size: 10px; font-weight: 800; letter-spacing: .8px; text-transform: uppercase; color: #94a3b8; padding: 10px 14px 5px; }
    .sg-thumb {
      width: 34px; height: 34px; border-radius: 10px; display: flex; align-items: center; justify-content: center;
      flex-shrink: 0; overflow: hidden;
    }

    /* ── Mobile header ── */
    .gf-m-head {
      background: linear-gradient(90deg, #5fb51f 0%, #2f9a1f 100%); color: #fff;
      padding: 10px 12px; display: flex; align-items: center; gap: 8px;
      box-shadow: 0 4px 14px rgba(47,154,31,.25); position: relative; z-index: 1001;
    }
    .gf-m-icon {
      background: none; border: none; color: #fff; cursor: pointer; padding: 6px; border-radius: 10px;
      position: relative; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    }
    .gf-m-icon:active { background: rgba(255,255,255,.18); }
    .gf-m-brand { flex: 1; min-width: 0; display: flex; align-items: center; gap: 8px; cursor: pointer; }
    .gf-m-brand img {
      height: 36px; width: auto; object-fit: contain; background: #fff; border-radius: 8px; padding: 2px; flex-shrink: 0;
    }
    .gf-m-brand-text { min-width: 0; }
    .gf-m-brand-name { font-weight: 800; font-size: 16px; line-height: 1.1; white-space: nowrap; }
    .gf-m-brand-sub { font-size: 11px; opacity: .92; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .gf-m-actions { display: flex; align-items: center; gap: 2px; flex-shrink: 0; }
    .gf-m-badge {
      position: absolute; top: -2px; right: -2px; background: #f0a202; color: #fff; font-size: 9px; font-weight: 800;
      min-width: 15px; height: 15px; border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 0 3px;
    }
    .gf-m-search { background: #fff; padding: 10px 12px; border-bottom: 1px solid #e3eefc; position: relative; z-index: 1001; }
    .gf-m-search .gf-search-wrap { max-width: none; margin: 0; }
    .gf-m-search .gf-search input { font-size: 15px; }

    /* ── Mobile drawer ── */
    .gf-drawer-backdrop { position: fixed; inset: 0; background: rgba(11,74,162,.35); z-index: 3000; }
    .gf-drawer {
      position: fixed; left: 0; top: 0; bottom: 0; width: min(86vw, 300px); background: #fff; z-index: 3001;
      display: flex; flex-direction: column; box-shadow: 8px 0 30px rgba(0,0,0,.2);
      animation: gfDrawerIn .25s ease;
    }
    @keyframes gfDrawerIn { from { transform: translateX(-100%); } to { transform: translateX(0); } }
    .gf-drawer-head {
      background: linear-gradient(135deg, #0b4aa2, #1e7ce0); color: #fff; padding: 16px 18px;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .gf-drawer-head .gf-m-brand img { background: #fff; }
    .gf-drawer-body { flex: 1; overflow-y: auto; padding: 8px 0; }
    .gf-m-link {
      display: flex; align-items: center; justify-content: space-between; width: 100%; text-align: left;
      padding: 13px 20px; font-size: 14px; font-weight: 600; color: #1f3b63; background: transparent; border: none;
      border-left: 4px solid transparent; cursor: pointer; text-decoration: none; font-family: inherit;
    }
    .gf-m-link:hover { background: #f1f9ec; color: #2f9a1f; }
    .gf-m-link.active { background: #eef6ff; color: #1e7ce0; border-left-color: #1e7ce0; }
    .gf-m-sub { background: #f8fbff; }
    .gf-drawer-foot { border-top: 1px solid #eef2f7; padding: 16px 18px; background: #f6fbf2; }

    /* ── Tablet ── */
    @media (max-width: 1180px) {
      .gf-strip-inner { padding: 6px 20px; }
      .gf-main { flex-wrap: wrap; padding: 12px 20px; gap: 12px 16px; }
      .gf-brand { order: 1; }
      .gf-actions { order: 2; margin-left: auto; }
      .gf-catwrap { order: 3; }
      .gf-search-wrap { order: 4; flex: 1 1 260px; max-width: none; margin: 0; }
      .gf-action-label { display: none; }
      .gf-nav-row { padding: 8px 20px; }
    }

    /* ── Mobile ── */
    @media (max-width: 767px) {
      .gf-desktop { display: none; }
      .gf-mobile { display: block; }
      .gf-cat-btn { min-width: 0; }
    }

    @media (max-width: 380px) {
      .gf-m-brand-sub { display: none; }
      .gf-m-brand-name { font-size: 14px; }
      .gf-m-brand img { height: 30px; }
      .gf-m-head { padding: 8px; gap: 4px; }
    }
  `}</style>
);

// ─── Hooks & helpers ──────────────────────────────────────────────────────────
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// Closes a dropdown when the user clicks/taps outside its ref
function useOutsideClick(ref, onOutside, active = true) {
  const handlerRef = useRef(onOutside);
  handlerRef.current = onOutside;
  useEffect(() => {
    if (!active) return;
    const h = (e) => {
      if (ref.current && !ref.current.contains(e.target)) handlerRef.current();
    };
    document.addEventListener('mousedown', h);
    document.addEventListener('touchstart', h, { passive: true });
    return () => {
      document.removeEventListener('mousedown', h);
      document.removeEventListener('touchstart', h);
    };
  }, [ref, active]);
}

const Highlight = ({ text = '', query = '' }) => {
  if (!query.trim()) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <span style={{ background: 'rgba(30,124,224,.14)', color: '#0b4aa2', fontWeight: 800, borderRadius: 3, padding: '0 1px' }}>
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </span>
  );
};

// ─── Category list (desktop dropdown + mobile drawer) ────────────────────────
const CatDropList = ({ onPick }) => {
  const navigate = useNavigate();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASEA}/api/Category/all`)
      .then(r => r.json())
      .then(data => {
        const all = Array.isArray(data) ? data : data.categories || data.data || [];
        setCats(all.filter(c => c.isActive !== false));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 16, textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>Loading…</div>;
  if (cats.length === 0) return <div style={{ padding: 16, textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>No categories found</div>;

  return (
    <div style={{ maxHeight: 360, overflowY: 'auto', padding: '6px 0' }}>
      {cats.map(cat => (
        <button
          key={cat.id}
          className="gf-cat-item"
          onClick={() => { navigate(`/user/product?categories=${cat.id}`); onPick?.(); }}
        >
          <div style={{
            width: 32, height: 32, borderRadius: 10, background: '#f1f9ec', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: '1px solid #dcefd0',
          }}>
            {cat.thumbnail || cat.image
              ? <img src={cat.thumbnail || cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <Leaf size={15} color="#2f9a1f" />}
          </div>
          {cat.name}
        </button>
      ))}
    </div>
  );
};

// ─── Suggestion dropdown ──────────────────────────────────────────────────────
const SuggestionDropdown = ({ loading, hasResults, query, suggestions, activeIndex, setActiveIndex, selectSuggestion, handleSearch }) => {
  let flatIdx = -1;
  return (
    <>
      {loading && (
        <div style={{ padding: '16px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#94a3b8', fontSize: 13 }}>
          <div style={{ width: 16, height: 16, border: '2px solid #dbeafe', borderTopColor: '#1e7ce0', borderRadius: '50%', animation: 'gfSpin .7s linear infinite' }} />
          Searching…
        </div>
      )}
      {!loading && !hasResults && (
        <div style={{ padding: '20px 14px', textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>
          No results for <strong>"{query}"</strong>
        </div>
      )}
      {!loading && hasResults && (
        <>
          {suggestions.categories.length > 0 && (
            <>
              <div className="sg-label">Categories</div>
              {suggestions.categories.map(cat => {
                flatIdx++;
                const fi = flatIdx;
                return (
                  <button key={`c-${cat.id}`} className={`sg-nav-item${activeIndex === fi ? ' active' : ''}`}
                    onMouseDown={(e) => { e.preventDefault(); selectSuggestion({ type: 'category', item: cat }); }}
                    onMouseEnter={() => setActiveIndex(fi)}>
                    <div className="sg-thumb" style={{ background: '#f1f9ec' }}>
                      {cat.thumbnail
                        ? <img src={cat.thumbnail} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <LayoutGrid size={14} color="#2f9a1f" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f3b63', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        <Highlight text={cat.name} query={query} />
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>Browse category</div>
                    </div>
                    <ChevronDown size={13} style={{ transform: 'rotate(-90deg)', color: '#cbd5e1', flexShrink: 0 }} />
                  </button>
                );
              })}
            </>
          )}
          {suggestions.categories.length > 0 && suggestions.products.length > 0 && <div style={{ height: 1, background: '#eef2f7', margin: '4px 0' }} />}
          {suggestions.products.length > 0 && (
            <>
              <div className="sg-label">Products</div>
              {suggestions.products.map(prod => {
                flatIdx++;
                const fi = flatIdx;
                const price = Number(prod.sellingPrice || prod.buyingPrice || 0);
                const image = prod.thumbnail || prod.additionalImages?.[0];
                const cat = typeof prod.category === 'object' ? prod.category?.name : '';
                return (
                  <button key={`p-${prod.id}`} className={`sg-nav-item${activeIndex === fi ? ' active' : ''}`}
                    onMouseDown={(e) => { e.preventDefault(); selectSuggestion({ type: 'product', item: prod }); }}
                    onMouseEnter={() => setActiveIndex(fi)}>
                    <div className="sg-thumb" style={{ background: '#f5f7fa' }}>
                      {image
                        ? <img src={image} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <Leaf size={14} color="#94a3b8" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1f3b63', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        <Highlight text={prod.name || ''} query={query} />
                      </div>
                      {cat && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{cat}</div>}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#2f9a1f', flexShrink: 0 }}>AED {price.toFixed(2)}</div>
                  </button>
                );
              })}
            </>
          )}
          <div style={{ padding: '10px 14px', borderTop: '1px solid #eef2f7', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>↑↓ navigate · Enter · Esc</span>
            <button onMouseDown={(e) => { e.preventDefault(); handleSearch(); }}
              style={{ fontSize: 12, fontWeight: 700, color: '#fff', background: 'linear-gradient(135deg,#1e7ce0,#0b4aa2)', border: 'none', borderRadius: 999, padding: '6px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5, marginLeft: 'auto' }}>
              <Search size={12} /> See all results
            </button>
          </div>
        </>
      )}
    </>
  );
};

// ─── Search bar (desktop + mobile) ────────────────────────────────────────────
const SearchBar = ({ onPick }) => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const wrapRef = useRef(null);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const debouncedQuery = useDebounce(query, 280);

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (!q) {
      setSuggestions({ products: [], categories: [] });
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch(`${API_BASEA}/api/Products/allFree?search=${encodeURIComponent(q)}&limit=5`),
          fetch(`${API_BASEA}/api/Category/all`),
        ]);
        const prodData = await prodRes.json();
        const catData = await catRes.json();
        if (cancelled) return;

        const products = (prodData.products || prodData.data || []).slice(0, 5);
        const allCats = Array.isArray(catData) ? catData : catData.categories || catData.data || [];
        const flatCats = allCats.flatMap(parent => [parent, ...(parent.subCategories || [])]);
        const categories = flatCats
          .filter(c => c.isActive !== false && c.name.toLowerCase().includes(q.toLowerCase()))
          .slice(0, 3);

        setSuggestions({ products, categories });
        setActiveIndex(-1);
      } catch {
        if (!cancelled) setSuggestions({ products: [], categories: [] });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [debouncedQuery]);

  useOutsideClick(wrapRef, () => setOpen(false), open);

  const allSuggestions = [
    ...suggestions.categories.map(c => ({ type: 'category', item: c })),
    ...suggestions.products.map(p => ({ type: 'product', item: p })),
  ];
  const hasResults = suggestions.categories.length > 0 || suggestions.products.length > 0;
  // Dropdown ab jab bhi query hai aur open ho, dikhega (loading ya results dono)
  const showDrop = open && query.trim().length > 0;

  const finish = () => {
    setOpen(false);
    setActiveIndex(-1);
    onPick?.();
  };

  const selectSuggestion = useCallback(({ type, item }) => {
    finish();
    if (type === 'category') {
      setQuery(item.name);
      navigate(`/user/product?categories=${item.id}`);
    } else {
      const name = item.name || '';
      setQuery(name);
      navigate(`/user/product?search=${encodeURIComponent(name)}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, onPick]);

  const handleSearch = useCallback((e) => {
    e?.preventDefault?.();
    const q = query.trim();
    finish();
    if (q) navigate(`/user/product?search=${encodeURIComponent(q)}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, navigate, onPick]);

  const handleKeyDown = (e) => {
    if (!showDrop) {
      if (e.key === 'Enter') { e.preventDefault(); handleSearch(); }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, allSuggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && allSuggestions[activeIndex]) selectSuggestion(allSuggestions[activeIndex]);
      else handleSearch();
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    setOpen(true);
    if (!val.trim()) setSuggestions({ products: [], categories: [] });
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions({ products: [], categories: [] });
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  return (
    <div ref={wrapRef} className="gf-search-wrap">
      <form onSubmit={handleSearch} className="gf-search" role="search">
        <input
          ref={inputRef}
          type="search"
          enterKeyHint="search"
          value={query}
          onChange={handleInputChange}
          onFocus={() => { if (query.trim()) setOpen(true); }}
          onKeyDown={handleKeyDown}
          placeholder="Search products or categories…"
          autoComplete="off"
          aria-label="Search products or categories"
        />
        {query && (
          <button type="button" className="gf-search-clear" onClick={handleClear} aria-label="Clear search">
            <X size={14} />
          </button>
        )}
        <button type="submit" className="gf-search-btn" aria-label="Search">
          <Search size={17} />
        </button>
      </form>

      {showDrop && (
        <div className="gf-drop gf-suggest-drop">
          <SuggestionDropdown
            loading={loading} hasResults={hasResults} query={query}
            suggestions={suggestions} activeIndex={activeIndex} setActiveIndex={setActiveIndex}
            selectSuggestion={selectSuggestion} handleSearch={handleSearch}
          />
        </div>
      )}
    </div>
  );
};

// ─── Main Navbar ──────────────────────────────────────────────────────────────
const UserNavbar = () => {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('userToken'));
  const [cartOpen, setCartOpen] = useState(false);
  const [catDropOpen, setCatDropOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [drawerCatsOpen, setDrawerCatsOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const hasFetchedRef = useRef(false);
  const catRef = useRef(null);
  const userRef = useRef(null);

  const user = { name: 'John Doe', avatar: null };

  useOutsideClick(catRef, () => setCatDropOpen(false), catDropOpen);
  useOutsideClick(userRef, () => setShowUserMenu(false), showUserMenu);

  // Sirf actual route change par menus band karo (hash/scroll par nahi)
  useEffect(() => {
    setMobileMenuOpen(false);
    setDrawerCatsOpen(false);
    setShowUserMenu(false);
    setCatDropOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!isLoggedIn) {
      hasFetchedRef.current = false;
      setCartCount(0);
      setWishlistCount(0);
      return;
    }
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    fetchCart()
      .then(data => setCartCount((data?.items || []).reduce((s, i) => s + (i.quantity || 0), 0)))
      .catch(() => setCartCount(0));

    fetchWishlist()
      .then(data => setWishlistCount((data?.products || []).length))
      .catch(() => setWishlistCount(0));
  }, [isLoggedIn]);

  const onCartUpdate = useCallback((e) => {
    setCartCount((e.detail?.items || []).reduce((s, i) => s + (i.quantity || 0), 0));
  }, []);

  const onWishlistUpdate = useCallback((e) => {
    setWishlistCount((e.detail?.products || []).length);
  }, []);

  useEffect(() => {
    window.addEventListener('cart-updated', onCartUpdate);
    window.addEventListener('wishlist-updated', onWishlistUpdate);
    return () => {
      window.removeEventListener('cart-updated', onCartUpdate);
      window.removeEventListener('wishlist-updated', onWishlistUpdate);
    };
  }, [onCartUpdate, onWishlistUpdate]);

  useEffect(() => {
    const handler = () => { setAuthMode('login'); setShowAuth(true); };
    window.addEventListener('open-login-modal', handler);
    return () => window.removeEventListener('open-login-modal', handler);
  }, []);

  const openLogin = () => { setAuthMode('login'); setShowAuth(true); };

  const handleLoginSuccess = useCallback((token) => {
    localStorage.setItem('userToken', token);
    setIsLoggedIn(true);
    setShowAuth(false);
    navigate('/');
  }, [navigate]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('userToken');
    setIsLoggedIn(false);
    setShowUserMenu(false);
    setMobileMenuOpen(false);
    setCartCount(0);
    setWishlistCount(0);
    navigate('/');
  }, [navigate]);

  const handleNavClick = useCallback((link) => {
    setMobileMenuOpen(false);
    if (!link.scrollTo) { navigate(link.to); return; }
    const scrollToSection = () => {
      document.getElementById(link.scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname === link.to) {
      scrollToSection();
    } else {
      navigate(link.to);
      requestAnimationFrame(() => setTimeout(scrollToSection, 300));
    }
  }, [navigate, location.pathname]);

  const closeDrawer = () => setMobileMenuOpen(false);
  const goDashboard = () => { navigate('/user/userDashboard'); setShowUserMenu(false); };

  const renderAvatar = (size = 42, iconSize = 20) => (
    <div className="gf-avatar" style={{ width: size, height: size }}>
      {user.avatar
        ? <img src={user.avatar} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : <User size={iconSize} />}
    </div>
  );

  const UserMenuDropdown = () => (
    <div className="gf-drop gf-usermenu">
      <button className="gf-menu-item" onClick={goDashboard}><User size={15} /> Dashboard</button>
      <div className="gf-menu-sep" />
      <button className="gf-menu-item danger" onClick={handleLogout}><LogOut size={15} /> Logout</button>
    </div>
  );

  return (
    <>
      <NavStyles />

      <header className="gf-navbar">

        {/* ═══════════════ DESKTOP / TABLET ═══════════════ */}
        <div className="gf-desktop">
          <div className="gf-strip">
            <div className="gf-strip-inner">
              <span className="gf-tag">{BRAND_TAGLINE}</span>
              <div className="gf-strip-right">
                <button className="gf-sel" aria-label="Language"><span style={{ fontSize: 14 }}>🇮🇳</span> EN <ChevronDown size={12} /></button>
                <button className="gf-sel" aria-label="Currency"><span>AED</span> · <span>INR</span> <ChevronDown size={12} /></button>
              </div>
            </div>
          </div>

          <div className="gf-main">
            <div className="gf-brand" onClick={() => navigate('/')} role="link" tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate('/')}>
              <img src={LOGO_SRC} alt={BRAND_NAME} />
              <div>
                <div className="gf-brand-name">{BRAND_NAME}</div>
                <div className="gf-brand-sub">fresh &amp; pure</div>
              </div>
            </div>

            <div className="gf-catwrap" ref={catRef}>
              <button className="gf-cat-btn" onClick={() => setCatDropOpen(p => !p)} aria-expanded={catDropOpen}>
                <LayoutGrid size={17} />
                All Categories
                <ChevronDown size={15} style={{ marginLeft: 'auto', transition: 'transform .2s', transform: catDropOpen ? 'rotate(180deg)' : 'none' }} />
              </button>
              {catDropOpen && (
                <div className="gf-drop gf-catdrop">
                  <CatDropList onPick={() => setCatDropOpen(false)} />
                </div>
              )}
            </div>

            <SearchBar />

            <div className="gf-actions">
              <button className="gf-action" onClick={() => navigate('/user/wishlist')} aria-label="Wishlist">
                <span className="gf-icon-wrap">
                  <Heart size={20} />
                  {wishlistCount > 0 && <span className="gf-badge">{wishlistCount}</span>}
                </span>
                <span className="gf-action-label">Wishlist</span>
              </button>

              <button className="gf-action" onClick={() => setCartOpen(true)} aria-label="Cart">
                <span className="gf-icon-wrap">
                  <ShoppingCart size={20} />
                  {cartCount > 0 && <span className="gf-badge">{cartCount}</span>}
                </span>
                <span className="gf-action-label">My Cart</span>
              </button>

              {isLoggedIn ? (
                <div className="gf-menuwrap" ref={userRef}>
                  <button className="gf-avatar-btn" onClick={() => setShowUserMenu(p => !p)} aria-label="Account menu">
                    {renderAvatar()}
                  </button>
                  {showUserMenu && <UserMenuDropdown />}
                </div>
              ) : (
                <button onClick={openLogin} className="gf-login-btn">Login</button>
              )}
            </div>
          </div>

          <div className="gf-nav-row">
            <nav className="gf-nav">
              {NAV_LINKS.map(link =>
                link.scrollTo ? (
                  <button key={link.label} onClick={() => handleNavClick(link)} className="gf-navlink">{link.label}</button>
                ) : (
                  <NavLink key={link.label} to={link.to} className={({ isActive }) => `gf-navlink${isActive ? ' active' : ''}`}>
                    {link.label}
                  </NavLink>
                )
              )}
            </nav>
          </div>
        </div>

        {/* ═══════════════ MOBILE ═══════════════ */}
        <div className="gf-mobile">
          <div className="gf-m-head">
            <button className="gf-m-icon" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu">
              <Menu size={24} />
            </button>

            <div className="gf-m-brand" onClick={() => navigate('/')} role="link" tabIndex={0}>
              <img src={LOGO_SRC} alt={BRAND_NAME} />
              <div className="gf-m-brand-text">
                <div className="gf-m-brand-name">{BRAND_NAME}</div>
                <div className="gf-m-brand-sub">{BRAND_TAGLINE}</div>
              </div>
            </div>

            <div className="gf-m-actions">
              <button className="gf-m-icon" onClick={() => setCartOpen(true)} aria-label="Cart">
                <ShoppingCart size={22} />
                {cartCount > 0 && <span className="gf-m-badge">{cartCount}</span>}
              </button>

              {isLoggedIn ? (
                <div className="gf-menuwrap" ref={userRef}>
                  <button className="gf-avatar-btn" onClick={() => setShowUserMenu(p => !p)} aria-label="Account menu">
                    {renderAvatar(32, 16)}
                  </button>
                  {showUserMenu && <UserMenuDropdown />}
                </div>
              ) : (
                <button onClick={openLogin} className="gf-login-btn" style={{ padding: '6px 12px', fontSize: 13 }}>Login</button>
              )}
            </div>
          </div>

          <div className="gf-m-search">
            <SearchBar />
          </div>
        </div>
      </header>

      {/* ═══════════════ MOBILE DRAWER ═══════════════ */}
      {mobileMenuOpen && (
        <>
          <div className="gf-drawer-backdrop" onClick={closeDrawer} />
          <aside className="gf-drawer" role="dialog" aria-label="Main menu">
            <div className="gf-drawer-head">
              <div className="gf-m-brand" onClick={() => { navigate('/'); closeDrawer(); }}>
                <img src={LOGO_SRC} alt={BRAND_NAME} />
                <div className="gf-m-brand-text">
                  <div className="gf-m-brand-name">{BRAND_NAME}</div>
                  <div className="gf-m-brand-sub">{BRAND_TAGLINE}</div>
                </div>
              </div>
              <button className="gf-m-icon" onClick={closeDrawer} aria-label="Close menu"><X size={22} /></button>
            </div>

            <div className="gf-drawer-body">
              {NAV_LINKS.map(link =>
                link.scrollTo ? (
                  <button key={link.label} onClick={() => handleNavClick(link)} className="gf-m-link">{link.label}</button>
                ) : (
                  <NavLink key={link.label} to={link.to} onClick={closeDrawer}
                    className={({ isActive }) => `gf-m-link${isActive ? ' active' : ''}`}>
                    {link.label}
                  </NavLink>
                )
              )}

              <button className="gf-m-link" onClick={() => setDrawerCatsOpen(p => !p)} aria-expanded={drawerCatsOpen}>
                All Categories
                <ChevronDown size={16} style={{ transition: 'transform .2s', transform: drawerCatsOpen ? 'rotate(180deg)' : 'none' }} />
              </button>
              {drawerCatsOpen && (
                <div className="gf-m-sub">
                  <CatDropList onPick={closeDrawer} />
                </div>
              )}

              <button className="gf-m-link" onClick={() => { navigate('/user/wishlist'); closeDrawer(); }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Heart size={16} /> Wishlist
                </span>
                {wishlistCount > 0 && (
                  <span style={{ background: '#f0a202', color: '#fff', fontSize: 11, fontWeight: 800, minWidth: 20, height: 20, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 6px' }}>
                    {wishlistCount}
                  </span>
                )}
              </button>
            </div>

            <div className="gf-drawer-foot">
              {isLoggedIn ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <button onClick={() => { navigate('/user/userDashboard'); closeDrawer(); }} className="gf-menu-item" style={{ padding: '10px 4px', fontSize: 14 }}>
                    <User size={16} /> Dashboard
                  </button>
                  <button onClick={handleLogout} className="gf-menu-item danger" style={{ padding: '10px 4px', fontSize: 14 }}>
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <button onClick={() => { openLogin(); closeDrawer(); }} className="gf-login-btn" style={{ width: '100%' }}>
                  <User size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} /> Login / Register
                </button>
              )}
            </div>
          </aside>
        </>
      )}

      {showAuth && (
        <AuthModal mode={authMode} onClose={() => setShowAuth(false)} onLoginSuccess={handleLoginSuccess} />
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};

export default UserNavbar;