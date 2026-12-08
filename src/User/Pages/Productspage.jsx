// src/Pages/ProductsPage.jsx
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { openLoginModal } from "../utils/authEvents";
import { addToCart, toggleWishlist, fetchWishlist } from "../utils/cartWishlist";
import { Helmet } from "react-helmet-async";
const API_BASEA = import.meta.env.VITE_API_URL;

// ─── Brand Theme (Goldfruit logo: green → lime, blue → sky) ───────────────────
const THEME = {
  green: "#3FAE1F",
  greenDark: "#2B8A12",
  lime: "#8FD400",
  blue: "#0B5FD1",
  sky: "#12B5FF",
  ink: "#0F172A",
  muted: "#64748B",
  line: "#E6EDF5",
  bg: "#F4F7FB",
  red: "#E11D48",
  orange: "#FF6B35",
};

const GRAD_GREEN = `linear-gradient(135deg, ${THEME.green}, ${THEME.lime})`;
const GRAD_BLUE  = `linear-gradient(135deg, ${THEME.blue}, ${THEME.sky})`;

// ─── Global styles (design only) ──────────────────────────────────────────────
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
    * { box-sizing: border-box; }
    body { font-family: 'Nunito', system-ui, sans-serif; background: ${THEME.bg}; margin: 0; color: ${THEME.ink}; }
    @keyframes gfFadeUp { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
    @keyframes gfShimmer { 0% { background-position:200% 0 } 100% { background-position:-200% 0 } }
    .gf-scroll::-webkit-scrollbar { width:6px; height:6px }
    .gf-scroll::-webkit-scrollbar-thumb { background:#cbd5e1; border-radius:10px }
    .gf-scroll::-webkit-scrollbar-track { background:transparent }
    .gf-scroll { scrollbar-width: thin; scrollbar-color:#cbd5e1 transparent; }
    .gf-noscroll::-webkit-scrollbar { display:none }
    .gf-noscroll { scrollbar-width:none; }
    .gf-card:hover { transform: translateY(-4px); box-shadow: 0 18px 40px rgba(15,23,42,0.12) !important; }
    .gf-card:hover .gf-img { transform: scale(1.06); }
    .gf-btn-add:hover:not(:disabled) { filter: brightness(1.06); }
    .gf-btn-add:active:not(:disabled) { transform: scale(0.98); }
    .gf-chip:hover { border-color: ${THEME.green} !important; color: ${THEME.greenDark} !important; }
    .gf-pill-btn:hover { border-color: ${THEME.green} !important; }
    input[type=range] { -webkit-appearance: none; appearance: none; background: transparent; }
    input[type=range]::-webkit-slider-runnable-track { height: 6px; border-radius: 6px; background: #e8edf3; }
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none; width: 22px; height: 22px; border-radius: 50%;
      background: ${GRAD_GREEN}; border: 3px solid #fff; box-shadow: 0 2px 8px rgba(63,174,31,0.45); margin-top: -8px; cursor: pointer;
    }
    input[type=range]::-moz-range-track { height: 6px; border-radius: 6px; background: #e8edf3; }
    input[type=range]::-moz-range-thumb { width: 22px; height: 22px; border-radius: 50%; background: ${THEME.green}; border: 3px solid #fff; cursor: pointer; }
    @media (max-width: 767px) {
      .gf-hero-title { font-size: 22px !important; }
      .gf-hero { padding: 18px 16px 70px !important; }
    }
  `}</style>
);

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, stroke = "currentColor", fill = "none", strokeWidth = 2, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={stroke}
    strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" style={style} aria-hidden="true">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const P = {
  search:  ["M21 21l-4.35-4.35", "M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"],
  filter:  "M22 3H2l8 9.46V19l4 2v-8.54L22 3z",
  grid:    ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M14 14h7v7h-7z", "M3 14h7v7H3z"],
  list:    ["M8 6h13", "M8 12h13", "M8 18h13", "M3 6h.01", "M3 12h.01", "M3 18h.01"],
  heart:   "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  cart:    ["M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z", "M3 6h18", "M16 10a4 4 0 01-8 0"],
  down:    "M6 9l6 6 6-6",
  up:      "M18 15l-6-6-6 6",
  x:       ["M18 6L6 18", "M6 6l12 12"],
  tag:     "M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z",
  box:     ["M16.5 9.4l-9-5.19", "M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z", "M3.27 6.96L12 12.01l8.73-5.05", "M12 22.08V12"],
  star:    "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  sort:    ["M3 6h18", "M7 12h10", "M10 18h4"],
  sidebar: ["M3 3h18v18H3z", "M9 3v18"],
  check:   "M20 6L9 17l-5-5",
};

// ─── Small UI pieces ──────────────────────────────────────────────────────────
const Stars = ({ rating = 4, size = 12 }) => (
  <span style={{ display:"inline-flex", gap:1 }}>
    {[1,2,3,4,5].map(i => (
      <Icon key={i} d={P.star} size={size} strokeWidth={1}
        fill={i<=rating ? "#F59E0B" : "#E2E8F0"} stroke={i<=rating ? "#F59E0B" : "#E2E8F0"} />
    ))}
  </span>
);

const Chip = ({ active, onClick, children }) => (
  <button type="button" className="gf-chip" onClick={onClick} style={{
    flexShrink:0, whiteSpace:"nowrap", padding:"9px 16px", borderRadius:999,
    border: active ? "1.5px solid transparent" : `1.5px solid ${THEME.line}`,
    background: active ? GRAD_GREEN : "#fff",
    color: active ? "#fff" : "#334155",
    fontWeight:800, fontSize:13, cursor:"pointer", fontFamily:"inherit",
    boxShadow: active ? "0 6px 16px rgba(63,174,31,0.32)" : "none",
    transition:"all 0.2s",
  }}>{children}</button>
);

const ActiveChip = ({ label, onRemove }) => (
  <span style={{
    display:"inline-flex", alignItems:"center", gap:6, padding:"5px 10px 5px 12px",
    background:"#F0FAE8", border:"1px solid #D3EFB8", borderRadius:999,
    fontSize:12, fontWeight:800, color:THEME.greenDark, whiteSpace:"nowrap",
  }}>
    {label}
    <button onClick={onRemove} aria-label="Remove filter" style={{
      background:"none", border:"none", cursor:"pointer", padding:0, display:"flex", color:"inherit",
    }}>
      <Icon d={P.x} size={11} strokeWidth={2.5}/>
    </button>
  </span>
);

const FilterSection = ({ title, icon, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom:`1px solid ${THEME.line}`, padding:"4px 0 14px", marginBottom:14 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between",
        background:"none", border:"none", cursor:"pointer", padding:"8px 0", color:THEME.ink, fontFamily:"inherit",
      }}>
        <span style={{ display:"flex", alignItems:"center", gap:8, fontSize:13.5, fontWeight:900 }}>
          {icon}{title}
        </span>
        <Icon d={open ? P.up : P.down} size={14} stroke="#94A3B8"/>
      </button>
      {open && <div style={{ paddingTop:4 }}>{children}</div>}
    </div>
  );
};

const CheckRow = ({ label, count, checked, onChange, indent = false }) => (
  <label style={{
    display:"flex", alignItems:"center", gap:10, cursor:"pointer",
    padding:"6px 0", userSelect:"none", paddingLeft: indent ? 4 : 0,
  }}>
    <span onClick={onChange} style={{
      width:18, height:18, borderRadius:6, flexShrink:0,
      border: checked ? `2px solid ${THEME.green}` : "2px solid #CBD5E1",
      background: checked ? GRAD_GREEN : "#fff",
      display:"flex", alignItems:"center", justifyContent:"center", transition:"all .15s",
    }}>
      {checked && <Icon d={P.check} size={11} strokeWidth={3} stroke="#fff"/>}
    </span>
    <span style={{ fontSize: indent ? 13 : 14, color: indent ? "#64748B" : "#334155", flex:1 }}>{label}</span>
    {count != null && (
      <span style={{ fontSize:11, color:"#94A3B8", background:"#F1F5F9", borderRadius:999, padding:"1px 8px", fontWeight:700 }}>
        {count}
      </span>
    )}
  </label>
);

const RadioRow = ({ checked, onClick, color = THEME.green, children }) => (
  <label style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer", padding:"6px 0", userSelect:"none" }}>
    <span onClick={onClick} style={{
      width:18, height:18, borderRadius:"50%", flexShrink:0,
      border: `2px solid ${checked ? color : "#CBD5E1"}`,
      background: checked ? color : "#fff",
      display:"flex", alignItems:"center", justifyContent:"center", transition:"all .15s",
    }}>
      {checked && <span style={{ width:6, height:6, borderRadius:"50%", background:"#fff" }}/>}
    </span>
    {children}
  </label>
);

const PriceSlider = ({ min, max, value, onChange }) => {
  const [localVal, setLocalVal] = useState(value);
  useEffect(() => setLocalVal(value), [value]);
  const pct = max > min ? ((localVal - min) / (max - min)) * 100 : 0;
  return (
    <div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"baseline", marginBottom:10 }}>
        <span style={{ fontSize:12, color:"#94A3B8", fontWeight:700 }}>AED {min}</span>
        <span style={{ fontSize:13, fontWeight:900, color:THEME.greenDark }}>Up to AED {localVal}</span>
        <span style={{ fontSize:12, color:"#94A3B8", fontWeight:700 }}>AED {max}</span>
      </div>
      <div style={{ position:"relative", height:24, display:"flex", alignItems:"center" }}>
        <div style={{ position:"absolute", left:0, right:0, height:6, background:"#E8EDF3", borderRadius:6 }}/>
        <div style={{ position:"absolute", left:0, width:`${pct}%`, height:6, background:GRAD_GREEN, borderRadius:6 }}/>
        <input type="range" min={min} max={max} value={localVal}
          onChange={e => setLocalVal(Number(e.target.value))}
          onMouseUp={() => onChange(localVal)} onTouchEnd={() => onChange(localVal)}
          style={{ position:"absolute", width:"100%", height:24, margin:0, zIndex:2, cursor:"pointer" }}/>
      </div>
    </div>
  );
};

// ─── Product Card ─────────────────────────────────────────────────────────────
const ProductCard = ({ product, view = "grid", isMobile = false, onUnwish }) => {
  const [wished, setWished]   = useState(false);
  const [added, setAdded]     = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const oldPrice   = Number(product.price || product.buyingPrice || 0);
  const price      = Number(product.oldPrice || product.sellingPrice);
  const name       = product.name || product.title || "Product";
  const unit       = product.unit || product.weight || "";
  const image      = product.image || product.thumbnail || product.images?.[0];
  const catName    = typeof product.category === "object" ? product.category?.name : product.category || "";
  const rating     = product.rating || 4;
  const reviews    = product.reviews || Math.floor(Math.random() * 120 + 5);
  const discount   = oldPrice ? Math.round((1 - price / oldPrice) * 100) : null;
  const stock      = product.stockQuantity ?? 0;
  const inStock    = stock > 0;
  const isLowStock = stock > 0 && stock <= 10;
  const isLoggedIn = () => !!localStorage.getItem("userToken");

  useEffect(() => {
    if (!isLoggedIn()) return;
    fetchWishlist().then(data => {
      const ids = (data.products || []).map(p => p.id || p);
      setWished(ids.includes(product.id));
    }).catch(() => {});
  }, [product.id]);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) { openLoginModal(); return; }
    if (loading) return;
    setLoading(true);
    try {
      await addToCart(product.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
      window.dispatchEvent(new CustomEvent("cart:added", {
        detail: {
          name: product.name || product.title || "Product",
          image: product.image || product.thumbnail || product.images?.[0] || null,
        }
      }));
    } catch { alert("Failed to add to cart."); }
    finally { setLoading(false); }
  };

  const handleWishlist = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) { openLoginModal(); return; }
    try {
      await toggleWishlist(product.id, wished);
      const nowWished = !wished;
      setWished(nowWished);
      if (!nowWished && onUnwish) onUnwish(product.id);
    } catch { alert("Failed to update wishlist."); }
  };

  const open = () => product.slug && navigate(`/products/${product.slug}`);
  const stockColor = !inStock ? "#DC2626" : isLowStock ? "#EA580C" : "#16A34A";
  const stockText  = !inStock ? "Out of stock" : isLowStock ? `Only ${stock} left` : "In stock";

  // ── List view ──
  if (view === "list") {
    return (
      <div onClick={open} className="gf-card" style={{
        display:"flex", gap: isMobile ? 10 : 18, background:"#fff", borderRadius:18,
        border:`1px solid ${THEME.line}`, boxShadow:"0 2px 10px rgba(15,23,42,0.05)",
        padding: isMobile ? 10 : 14, cursor:"pointer", transition:"all .25s ease",
        animation:"gfFadeUp .35s ease both",
      }}>
        <div style={{
          position:"relative", width: isMobile ? 96 : 140, height: isMobile ? 96 : 140, flexShrink:0,
          borderRadius:14, overflow:"hidden", background:"linear-gradient(160deg,#EEF8FF,#F1FAE6)",
        }}>
          {image
            ? <img className="gf-img" src={image} alt={name} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .5s ease" }}/>
            : <span style={{ fontSize:30, display:"flex", alignItems:"center", justifyContent:"center", height:"100%" }}>🛒</span>}
          {discount > 0 && (
            <span style={{ position:"absolute", top:6, left:6, background:"linear-gradient(135deg,#FF7A2E,#FF4D4D)", color:"#fff", fontSize:9, fontWeight:900, padding:"3px 7px", borderRadius:8 }}>{discount}% OFF</span>
          )}
        </div>

        <div style={{ flex:1, display:"flex", flexDirection:"column", gap:4, minWidth:0 }}>
          {catName && <div style={{ fontSize:10, color:THEME.blue, fontWeight:900, textTransform:"uppercase", letterSpacing:.6 }}>{catName}</div>}
          <div style={{ fontSize: isMobile ? 13 : 15, fontWeight:800, color:THEME.ink, lineHeight:1.35, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>{name}</div>
          <div style={{ display:"flex", alignItems:"center", gap:6 }}>
            <Stars rating={rating} size={isMobile ? 10 : 12}/>
            <span style={{ fontSize:11, color:THEME.muted }}>({reviews})</span>
          </div>
          <div style={{ display:"flex", alignItems:"baseline", gap:8, marginTop:"auto", paddingTop:4, flexWrap:"wrap" }}>
            <span style={{ fontSize: isMobile ? 15 : 19, fontWeight:900, color:THEME.greenDark }}>AED {price.toFixed(2)}</span>
            {oldPrice > 0 && oldPrice !== price && <span style={{ fontSize:11, color:"#94A3B8", textDecoration:"line-through" }}>AED {oldPrice.toFixed(2)}</span>}
          </div>
        </div>

        <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", justifyContent:"space-between", flexShrink:0, gap:8 }}>
          <button onClick={handleWishlist} aria-label="Wishlist" style={{
            background:"#fff", border:`1px solid ${THEME.line}`, borderRadius:"50%", width:32, height:32,
            display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer",
          }}>
            <Icon d={P.heart} size={15} fill={wished ? THEME.red : "none"} stroke={wished ? THEME.red : "#94A3B8"}/>
          </button>
          <button onClick={handleAddToCart} disabled={!inStock} className="gf-btn-add" style={{
            padding: isMobile ? "8px 12px" : "9px 16px", borderRadius:12, border:"none",
            background: added ? GRAD_BLUE : inStock ? GRAD_GREEN : "#E2E8F0",
            color: inStock ? "#fff" : "#94A3B8", fontSize: isMobile ? 11 : 12, fontWeight:900,
            cursor: inStock ? "pointer" : "not-allowed", display:"flex", alignItems:"center", gap:5,
            whiteSpace:"nowrap", fontFamily:"inherit", boxShadow: inStock ? "0 6px 14px rgba(63,174,31,.28)" : "none",
          }}>
            <Icon d={P.cart} size={13} stroke={inStock ? "#fff" : "#94A3B8"}/>
            {isMobile ? (added ? "✓" : "Add") : (added ? "Added!" : "Add to Cart")}
          </button>
        </div>
      </div>
    );
  }

  // ── Grid view ──
  return (
    <div onClick={open} className="gf-card" style={{
      background:"#fff", borderRadius:18, border:`1px solid ${THEME.line}`,
      boxShadow:"0 2px 12px rgba(15,23,42,0.06)", cursor:"pointer",
      transition:"transform .25s ease, box-shadow .25s ease",
      display:"flex", flexDirection:"column", overflow:"hidden", animation:"gfFadeUp .35s ease both",
    }}>
      <div style={{ position:"relative", background:"linear-gradient(160deg,#EEF8FF,#F1FAE6)", aspectRatio:"1 / 1", overflow:"hidden" }}>
        {image
          ? <img className="gf-img" src={image} alt={name} loading="lazy" style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform .5s ease" }}/>
          : <div style={{ height:"100%", display:"flex", alignItems:"center", justifyContent:"center", fontSize: isMobile ? 32 : 44 }}>🛒</div>}

        {discount > 0 && (
          <span style={{ position:"absolute", top:10, left:10, background:"linear-gradient(135deg,#FF7A2E,#FF4D4D)", color:"#fff", fontSize:10, fontWeight:900, padding:"4px 8px", borderRadius:8, letterSpacing:.3 }}>
            {discount}% OFF
          </span>
        )}

        {!inStock && (
          <div style={{ position:"absolute", inset:0, background:"rgba(255,255,255,0.72)", display:"flex", alignItems:"center", justifyContent:"center" }}>
            <span style={{ fontSize:12, fontWeight:800, color:"#DC2626", background:"#fff", padding:"5px 12px", borderRadius:999, border:"1px solid #FECACA" }}>Out of stock</span>
          </div>
        )}

        <button onClick={handleWishlist} aria-label="Wishlist" style={{
          position:"absolute", top:10, right:10, background:"#fff", border:"none",
          borderRadius:"50%", width:34, height:34, cursor:"pointer",
          display:"flex", alignItems:"center", justifyContent:"center",
          boxShadow:"0 4px 12px rgba(15,23,42,0.14)",
        }}>
          <Icon d={P.heart} size={15} fill={wished ? THEME.red : "none"} stroke={wished ? THEME.red : "#94A3B8"}/>
        </button>
      </div>

      <div style={{ padding: isMobile ? "11px 11px 13px" : "14px 14px 16px", display:"flex", flexDirection:"column", gap: isMobile ? 4 : 6, flex:1 }}>
        {catName && <div style={{ fontSize:9.5, color:THEME.blue, fontWeight:900, textTransform:"uppercase", letterSpacing:.6 }}>{catName}</div>}
        <div style={{
          fontSize: isMobile ? 12.5 : 13.5, fontWeight:800, color:THEME.ink, lineHeight:1.35,
          minHeight: isMobile ? 34 : 38, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical",
        }}>{name}</div>

        <div style={{ display:"flex", alignItems:"center", gap:5 }}>
          <Stars rating={rating} size={isMobile ? 10 : 12}/>
          <span style={{ fontSize:10, color:"#94A3B8" }}>({reviews})</span>
        </div>

        {!isMobile && unit && <div style={{ fontSize:11, color:"#94A3B8", fontWeight:700 }}>{unit}</div>}

        <div style={{ fontSize:10.5, fontWeight:800, color: stockColor }}>{stockText}</div>

        <div style={{ display:"flex", alignItems:"baseline", gap:6, marginTop:"auto", paddingTop:4 }}>
          <span style={{ fontSize: isMobile ? 14.5 : 17, fontWeight:900, color:THEME.greenDark }}>AED {price.toFixed(2)}</span>
          {oldPrice > 0 && oldPrice !== price && <span style={{ fontSize:11, color:"#94A3B8", textDecoration:"line-through" }}>AED {oldPrice.toFixed(2)}</span>}
        </div>

        <button onClick={handleAddToCart} disabled={!inStock} className="gf-btn-add" style={{
          width:"100%", padding: isMobile ? "9px 0" : "10px 0", marginTop:6, borderRadius:12, border:"none",
          background: added ? GRAD_BLUE : inStock ? GRAD_GREEN : "#E2E8F0",
          color: inStock ? "#fff" : "#94A3B8", fontSize:12.5, fontWeight:900,
          cursor: inStock ? "pointer" : "not-allowed",
          display:"flex", alignItems:"center", justifyContent:"center", gap:6, fontFamily:"inherit",
          boxShadow: inStock ? "0 6px 14px rgba(63,174,31,.28)" : "none", transition:"all .2s",
        }}>
          <Icon d={P.cart} size={14} stroke={inStock ? "#fff" : "#94A3B8"}/>
          {added ? "Added ✓" : "Add to Cart"}
        </button>
      </div>
    </div>
  );
};

// ─── Skeleton ─────────────────────────────────────────────────────────────────
const SkeletonCard = ({ isMobile }) => {
  const shimmer = { background:"linear-gradient(90deg,#EEF2F7 25%,#F8FAFC 50%,#EEF2F7 75%)", backgroundSize:"200% 100%", animation:"gfShimmer 1.3s linear infinite", borderRadius:8 };
  return (
    <div style={{ borderRadius:18, overflow:"hidden", background:"#fff", border:`1px solid ${THEME.line}` }}>
      <div style={{ aspectRatio:"1 / 1", ...shimmer, borderRadius:0 }}/>
      <div style={{ padding:14, display:"flex", flexDirection:"column", gap:10 }}>
        <div style={{ height:10, width:"40%", ...shimmer }}/>
        <div style={{ height:14, width:"90%", ...shimmer }}/>
        <div style={{ height:14, width:"70%", ...shimmer }}/>
        <div style={{ height: isMobile ? 34 : 38, marginTop:6, borderRadius:12, ...shimmer }}/>
      </div>
    </div>
  );
};

// ─── Constants ────────────────────────────────────────────────────────────────
const SORT_OPTIONS = [
  { value:"default",    label:"Default" },
  { value:"price-asc",  label:"Price: Low → High" },
  { value:"price-desc", label:"Price: High → Low" },
  { value:"rating",     label:"Top Rated" },
  { value:"newest",     label:"Newest First" },
  { value:"discount",   label:"Biggest Discount" },
  { value:"name-asc",   label:"Name: A–Z" },
  { value:"name-desc",  label:"Name: Z–A" },
];

const RATING_OPTIONS = [
  { value:4, label:"4★ & above" },
  { value:3, label:"3★ & above" },
  { value:2, label:"2★ & above" },
];

const DISCOUNT_OPTIONS = [
  { value:10, label:"10% or more" },
  { value:25, label:"25% or more" },
  { value:50, label:"50% or more" },
  { value:70, label:"70% or more" },
];

const MAX_PRICE = 1000;

// ─── Section header (category row) ────────────────────────────────────────────
const CategoryRowHeader = ({ name, totalCount, onViewAll }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, marginBottom:14 }}>
    <div style={{ display:"flex", alignItems:"center", gap:10, minWidth:0 }}>
      <div style={{ width:5, height:22, borderRadius:3, background:`linear-gradient(${THEME.green}, ${THEME.blue})`, flexShrink:0 }}/>
      <h2 style={{ margin:0, fontSize:18, fontWeight:900, color:THEME.ink, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{name}</h2>
      <span style={{ fontSize:12, color:THEME.muted, background:"#EEF2F7", borderRadius:999, padding:"2px 9px", fontWeight:800, flexShrink:0 }}>{totalCount}</span>
    </div>
    {totalCount > 2 && (
      <button onClick={onViewAll} style={{
        fontSize:12, fontWeight:800, color:THEME.blue, background:"#EAF3FF",
        border:"none", borderRadius:10, padding:"7px 12px", cursor:"pointer",
        fontFamily:"inherit", whiteSpace:"nowrap", flexShrink:0,
      }}>View all →</button>
    )}
  </div>
);

// ─── Filter body (shared by sidebar + mobile sheet) ──────────────────────────
const FilterBody = ({
  isMobile, onClose, nestedCats, catLoading, catCounts, selectedCats, toggleCat,
  maxPrice, priceMax, setMaxPrice, minRating, setMinRating,
  minDiscount, setMinDiscount, inStockOnly, setInStockOnly,
  onSaleOnly, setOnSaleOnly, activeCount, clearAll, resetPage,
}) => (
  <div style={{ fontFamily:"'Nunito', system-ui, sans-serif" }}>
    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
      <span style={{ display:"flex", alignItems:"center", gap:8, fontSize:15, fontWeight:900, color:THEME.ink }}>
        <span style={{ width:28, height:28, borderRadius:9, background:GRAD_GREEN, display:"inline-flex", alignItems:"center", justifyContent:"center" }}>
          <Icon d={P.filter} size={13} stroke="#fff"/>
        </span>
        Filters
      </span>
      <div style={{ display:"flex", alignItems:"center", gap:8 }}>
        {activeCount > 0 && (
          <button onClick={clearAll} style={{ fontSize:11, fontWeight:800, color:"#DC2626", background:"#FEF2F2", border:"1px solid #FECACA", borderRadius:999, padding:"4px 10px", cursor:"pointer", fontFamily:"inherit" }}>
            Reset
          </button>
        )}
        {isMobile && (
          <button onClick={onClose} aria-label="Close" style={{ background:"#F1F5F9", border:"none", borderRadius:"50%", width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}>
            <Icon d={P.x} size={14} stroke="#475569"/>
          </button>
        )}
      </div>
    </div>

    <FilterSection title="Categories" icon={<Icon d={P.box} size={14} stroke={THEME.green}/>}>
      {catLoading ? (
        [...Array(5)].map((_, i) => (
          <div key={i} style={{ height:24, marginBottom:8, borderRadius:6, background:"linear-gradient(90deg,#EEF2F7 25%,#F8FAFC 50%,#EEF2F7 75%)", backgroundSize:"200% 100%", animation:"gfShimmer 1.3s linear infinite" }}/>
        ))
      ) : nestedCats.length === 0 ? (
        <p style={{ fontSize:12, color:"#94A3B8", margin:0 }}>No categories found.</p>
      ) : (
        <div className="gf-scroll" style={{ maxHeight:280, overflowY:"auto", paddingRight:4 }}>
          {nestedCats.map(parent => {
            const subs = (parent.subCategories || []).filter(s => s.isActive !== false);
            const pc = catCounts[parent.id] || 0;
            return (
              <div key={parent.id} style={{ marginBottom:4 }}>
                {subs.length === 0 ? (
                  <CheckRow label={parent.name} count={pc}
                    checked={selectedCats.includes(String(parent.id))}
                    onChange={() => toggleCat(parent.id)}/>
                ) : (
                  <div style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 0 2px", fontSize:11, fontWeight:900, color:"#64748B", textTransform:"uppercase", letterSpacing:.5 }}>
                    📁 {parent.name}
                    <span style={{ fontSize:10, color:"#94A3B8", background:"#F1F5F9", borderRadius:999, padding:"1px 7px", fontWeight:800 }}>{pc}</span>
                  </div>
                )}
                {subs.length > 0 && (
                  <div style={{ marginLeft:6, paddingLeft:12, borderLeft:`2px solid #D3EFB8` }}>
                    {subs.map(sub => (
                      <CheckRow key={sub.id} indent label={sub.name} count={catCounts[sub.id] || 0}
                        checked={selectedCats.includes(String(sub.id))}
                        onChange={() => toggleCat(sub.id)}/>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </FilterSection>

    <FilterSection title="Price Range" icon={<Icon d={P.tag} size={14} stroke={THEME.green}/>}>
      <PriceSlider min={0} max={priceMax || MAX_PRICE}
        value={maxPrice > (priceMax || MAX_PRICE) ? (priceMax || MAX_PRICE) : maxPrice}
        onChange={v => { setMaxPrice(v); resetPage(); }}/>
    </FilterSection>

    <FilterSection title="Customer Rating" icon={<Icon d={P.star} size={13} fill="#F59E0B" stroke="#F59E0B"/>}>
      {RATING_OPTIONS.map(opt => (
        <RadioRow key={opt.value} checked={minRating === opt.value}
          onClick={() => { setMinRating(minRating === opt.value ? null : opt.value); resetPage(); }}>
          <Stars rating={opt.value} size={13}/>
          <span style={{ fontSize:13, color:"#475569" }}>{opt.label}</span>
        </RadioRow>
      ))}
    </FilterSection>

    <FilterSection title="Discount" icon={<Icon d={P.tag} size={13} stroke={THEME.orange}/>}>
      {DISCOUNT_OPTIONS.map(opt => (
        <RadioRow key={opt.value} checked={minDiscount === opt.value} color={THEME.orange}
          onClick={() => { setMinDiscount(minDiscount === opt.value ? null : opt.value); resetPage(); }}>
          <span style={{ fontSize:13, color:"#475569" }}>{opt.label}</span>
        </RadioRow>
      ))}
    </FilterSection>

    <FilterSection title="Availability" icon={<Icon d={P.box} size={13} stroke={THEME.green}/>}>
      <CheckRow label="In Stock Only" checked={inStockOnly} onChange={() => { setInStockOnly(v => !v); resetPage(); }}/>
      <CheckRow label="On Sale" checked={onSaleOnly} onChange={() => { setOnSaleOnly(v => !v); resetPage(); }}/>
    </FilterSection>

    {isMobile && (
      <button onClick={onClose} style={{
        width:"100%", padding:"14px 0", marginTop:10, background:GRAD_GREEN, color:"#fff",
        border:"none", borderRadius:14, fontSize:15, fontWeight:900, cursor:"pointer", fontFamily:"inherit",
        boxShadow:"0 8px 20px rgba(63,174,31,.3)",
      }}>Show Results</button>
    )}
  </div>
);

// ─── Filter panel wrapper (sidebar desktop / bottom sheet mobile) ────────────
const FilterPanel = ({ isMobile, open, onClose, ...rest }) => {
  if (isMobile) {
    return (
      <>
        <div onClick={onClose} style={{
          position:"fixed", inset:0, background:"rgba(15,23,42,0.45)", zIndex:998,
          opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none", transition:"opacity .3s",
        }}/>
        <div style={{
          position:"fixed", left:0, right:0, bottom:0, zIndex:999,
          background:"#fff", borderRadius:"22px 22px 0 0",
          boxShadow:"0 -10px 40px rgba(15,23,42,0.18)",
          transform: open ? "translateY(0)" : "translateY(102%)",
          transition:"transform .35s cubic-bezier(.32,.72,0,1)",
          maxHeight:"88vh", overflowY:"auto", padding:"0 18px 24px",
        }}>
          <div style={{ width:44, height:5, borderRadius:3, background:"#E2E8F0", margin:"10px auto 14px" }}/>
          <FilterBody isMobile onClose={onClose} {...rest}/>
        </div>
      </>
    );
  }
  return (
    <aside style={{
      width: open ? 270 : 0, minWidth: open ? 270 : 0, overflow:"hidden",
      transition:"all .3s ease", flexShrink:0, alignSelf:"flex-start", position:"sticky", top:88,
    }}>
      <div className="gf-scroll" style={{
        background:"#fff", borderRadius:18, border:`1px solid ${THEME.line}`,
        boxShadow:"0 4px 18px rgba(15,23,42,0.05)", padding:"18px 16px",
        width:270, maxHeight:"calc(100vh - 110px)", overflowY:"auto",
      }}>
        <FilterBody isMobile={false} onClose={onClose} {...rest}/>
      </div>
    </aside>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [catLoading, setCatLoading]   = useState(true);

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [selectedCats, setSelectedCats] = useState(
    searchParams.get("categories") ? searchParams.get("categories").split(",") : []
  );
  const [maxPrice, setMaxPrice]       = useState(MAX_PRICE);
  const [minRating, setMinRating]     = useState(null);
  const [minDiscount, setMinDiscount] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly]   = useState(false);
  const [sortBy, setSortBy]           = useState("default");

  const [view, setView]               = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [sortDropOpen, setSortDropOpen] = useState(false);

  const PER_PAGE    = view === "grid" ? 20 : 15;
  const searchQuery = searchParams.get("search") || "";

  useEffect(() => {
    const q = searchParams.get("search") || "";
    setSearchInput(q); setCurrentPage(1);
  }, [searchParams]);

  useEffect(() => {
    const cats = searchParams.get("categories");
    setSelectedCats(cats ? cats.split(",") : []); setCurrentPage(1);
  }, [searchParams]);

  // Fetch products
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        let all = [], page = 1, totalPages = 1;
        do {
          const res  = await fetch(`${API_BASEA}/api/Products/allFree?page=${page}&limit=100`);
          const data = await res.json();
          const batch = Array.isArray(data) ? data : data.products || data.data || [];
          all = [...all, ...batch];
          totalPages = data.totalPages || 1; page++;
        } while (page <= totalPages);
        setAllProducts(all);
      } catch(e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, []);

  // Fetch categories
  useEffect(() => {
    fetch(`${API_BASEA}/api/Category/all`)
      .then(r => r.json())
      .then(data => {
        const cats = Array.isArray(data) ? data : data.categories || data.data || [];
        setCategories(cats.filter(c => c.isActive !== false));
      })
      .catch(() => {})
      .finally(() => setCatLoading(false));
  }, []);

  // ── Derived data (unchanged logic) ──
  const allCatIds = categories.flatMap(parent => [parent, ...(parent.subCategories || [])]);

  const priceMax = allProducts.length
    ? Math.min(MAX_PRICE, Math.ceil(Math.max(...allProducts.map(p => p.price || p.buyingPrice || 0))))
    : MAX_PRICE;

  const catCounts = allCatIds.reduce((acc, cat) => {
    acc[cat.id] = allProducts.filter(p =>
      String(p.category_id || p.category?.id || '') === String(cat.id)
    ).length;
    return acc;
  }, {});

  const isDefaultView = !searchQuery && selectedCats.length === 0 && maxPrice >= priceMax
    && minRating === null && minDiscount === null && !inStockOnly && !onSaleOnly && sortBy === "default";

  const defaultViewGroups = !loading && isDefaultView
    ? categories
        .filter(cat => !cat.parent_id)
        .map(cat => {
          const subIds = (cat.subCategories || []).map(s => String(s.id));
          const allIds = [String(cat.id), ...subIds];
          const products = allProducts
            .filter(p => allIds.includes(String(p.category_id || p.category?.id || '')))
            .slice(0, 4);
          const totalCount = allProducts.filter(p =>
            allIds.includes(String(p.category_id || p.category?.id || ''))
          ).length;
          return { cat, products, totalCount };
        })
        .filter(g => g.totalCount > 0)
    : [];

  const filtered = allProducts.filter(p => {
    const price    = Number(p.sellingPrice || 0);
    const oldPrice = Number(p.buyingPrice || 0);
    const rating   = Number(p.rating || 4);
    const name     = (p.name || p.title || "").toLowerCase();
    const catId    = String(p.category_id || p.category?.id || "");
    const inStock  = (p.stockQuantity ?? 0) > 0;
    const discount = oldPrice && oldPrice > price ? Math.round((1 - price / oldPrice) * 100) : 0;

    if (searchQuery && !name.includes(searchQuery.toLowerCase())) return false;

    if (selectedCats.length) {
      const directMatch = selectedCats.includes(catId);
      const parentMatch = selectedCats.some(selectedId => {
        const parentCat = categories.find(c => String(c.id) === selectedId);
        if (!parentCat) return false;
        const subIds = (parentCat.subCategories || []).map(s => String(s.id));
        return subIds.includes(catId);
      });
      if (!directMatch && !parentMatch) return false;
    }

    if (price > maxPrice) return false;
    if (minRating && rating < minRating) return false;
    if (minDiscount && discount < minDiscount) return false;
    if (inStockOnly && !inStock) return false;
    if (onSaleOnly && !oldPrice) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const pa = Number(a.sellingPrice || 0);
    const pb = Number(b.sellingPrice || 0);
    const oa = Number(a.buyingPrice || 0);
    const ob = Number(b.buyingPrice || 0);
    const da = oa && oa > pa ? Math.round((1 - pa / oa) * 100) : 0;
    const db = ob && ob > pb ? Math.round((1 - pb / ob) * 100) : 0;
    switch (sortBy) {
      case "price-asc":  return pa - pb;
      case "price-desc": return pb - pa;
      case "rating":     return (b.rating || 4) - (a.rating || 4);
      case "discount":   return db - da;
      case "name-asc":   return (a.name || "").localeCompare(b.name || "");
      case "name-desc":  return (b.name || "").localeCompare(a.name || "");
      default: return 0;
    }
  });

  const totalPages = Math.ceil(sorted.length / PER_PAGE);
  const paginated  = sorted.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);
  const resetPage  = () => setCurrentPage(1);

  const activeFilters = [
    ...selectedCats.map(id => {
      const cat = allCatIds.find(c => String(c.id) === String(id));
      return cat
        ? { key:`cat-${id}`, label:cat.name, remove:() => { setSelectedCats(s => s.filter(x => x !== id)); resetPage(); } }
        : null;
    }).filter(Boolean),
    maxPrice < priceMax ? { key:"price", label:`Under AED ${maxPrice}`, remove:() => { setMaxPrice(priceMax); resetPage(); } } : null,
    minRating   ? { key:"rating",   label:`${minRating}★+`,        remove:() => { setMinRating(null); resetPage(); } } : null,
    minDiscount ? { key:"discount", label:`${minDiscount}%+ off`,  remove:() => { setMinDiscount(null); resetPage(); } } : null,
    inStockOnly ? { key:"stock",    label:"In Stock",              remove:() => { setInStockOnly(false); resetPage(); } } : null,
    onSaleOnly  ? { key:"sale",     label:"On Sale",               remove:() => { setOnSaleOnly(false); resetPage(); } } : null,
  ].filter(Boolean);

  const clearAllFilters = () => {
    setSelectedCats([]); setMaxPrice(priceMax); setMinRating(null);
    setMinDiscount(null); setInStockOnly(false); setOnSaleOnly(false);
    setSortBy("default"); setSearchParams({}); resetPage();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (q) setSearchParams({ search:q }); else setSearchParams({});
    resetPage();
  };

  const toggleCat = (id) => {
    const sid = String(id);
    setSelectedCats(s => s.includes(sid) ? s.filter(x => x !== sid) : [...s, sid]);
    resetPage();
  };

  const handleViewAllCategory = (catId) => {
    setSelectedCats([String(catId)]); resetPage();
  };

  const pageRange = () => {
    const pages = []; const delta = isMobile ? 1 : 2;
    for (let i = Math.max(1, currentPage - delta); i <= Math.min(totalPages, currentPage + delta); i++) pages.push(i);
    return pages;
  };

  const nestedCats = categories
    .filter(c => !c.parent_id)
    .map(parent => ({
      ...parent,
      subCategories: parent.subCategories || categories.filter(c => String(c.parent_id) === String(parent.id)),
    }));

  const activeCount = activeFilters.length;

  const filterBodyProps = {
    nestedCats, catLoading, catCounts, selectedCats, toggleCat,
    maxPrice, priceMax, setMaxPrice, minRating, setMinRating,
    minDiscount, setMinDiscount, inStockOnly, setInStockOnly,
    onSaleOnly, setOnSaleOnly, activeCount, clearAll: clearAllFilters, resetPage,
  };

  const gridCols = isMobile
    ? "repeat(2, minmax(0,1fr))"
    : sidebarOpen
      ? "repeat(auto-fill, minmax(210px,1fr))"
      : "repeat(auto-fill, minmax(230px,1fr))";

  const headerSub = loading
    ? "Loading products…"
    : isDefaultView
      ? `${allProducts.length.toLocaleString()} products across ${defaultViewGroups.length} categories`
      : `${sorted.length.toLocaleString()} products found`;

  return (
    <>
      <Helmet>
        <title>Products - CPNA Food Stuff | Fresh Groceries Online</title>
        <meta name="description" content="Shop fresh fruits, vegetables, dairy and daily essentials online at CPNA Food Stuff." />
        <link rel="canonical" href="https://shop.cpnafoods.com/user/product" />
      </Helmet>
      <GlobalStyles/>

      <div style={{ background:THEME.bg, minHeight:"100vh" }}>

        {/* ── Hero + search ── */}
        <section className="gf-hero" style={{
          background:`linear-gradient(110deg, ${THEME.blue} 0%, ${THEME.sky} 38%, ${THEME.green} 72%, ${THEME.lime} 100%)`,
          color:"#fff", position:"relative", overflow:"hidden",
        }}>
          <div style={{ position:"absolute", inset:0, background:"radial-gradient(circle at 85% -10%, rgba(255,255,255,.3), transparent 45%)", pointerEvents:"none" }}/>
          <div style={{
            maxWidth:1400, margin:"0 auto", padding: isMobile ? "18px 16px 70px" : "30px 24px 80px",
            position:"relative", zIndex:1, display:"flex", flexWrap:"wrap", gap:18,
            alignItems:"flex-end", justifyContent:"space-between",
          }}>
            <div style={{ minWidth:0 }}>
              <div style={{ fontSize:11.5, fontWeight:900, letterSpacing:1.2, textTransform:"uppercase", opacity:.92 }}>Fresh &amp; Fast</div>
              <h1 className="gf-hero-title" style={{ fontSize: isMobile ? 22 : 34, fontWeight:900, margin:"4px 0 6px", letterSpacing:-0.5, lineHeight:1.1 }}>
                {searchQuery ? `Results for "${searchQuery}"` : "All Products"}
              </h1>
              <p style={{ margin:0, fontSize:13.5, opacity:.95 }}>{headerSub}</p>
            </div>
            <form onSubmit={handleSearchSubmit} style={{
              display:"flex", alignItems:"center", background:"#fff", borderRadius:999,
              padding:"5px 5px 5px 16px", boxShadow:"0 10px 30px rgba(11,95,209,.25)",
              width: isMobile ? "100%" : "min(440px,100%)",
            }}>
              <input value={searchInput} onChange={e => setSearchInput(e.target.value)}
                placeholder="Search fresh products…"
                style={{ flex:1, minWidth:0, border:"none", outline:"none", fontSize:14, color:THEME.ink, background:"transparent", padding:"8px 0", fontFamily:"inherit" }}/>
              <button type="submit" aria-label="Search" style={{
                width:40, height:40, borderRadius:"50%", border:"none", background:GRAD_GREEN,
                display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0,
              }}>
                <Icon d={P.search} size={17} stroke="#fff"/>
              </button>
            </form>
          </div>
        </section>

        {/* ── Category chips (floating card) ── */}
        <div style={{ maxWidth:1400, margin:"-42px auto 0", padding: isMobile ? "0 12px" : "0 24px", position:"relative", zIndex:2 }}>
          <div className="gf-noscroll" style={{
            display:"flex", gap:10, overflowX:"auto", padding:12, background:"#fff",
            borderRadius:18, boxShadow:"0 10px 30px rgba(15,23,42,.08)",
          }}>
            <Chip active={selectedCats.length === 0} onClick={() => { setSelectedCats([]); resetPage(); }}>All</Chip>
            {categories.map(c => {
              const on = selectedCats.length === 1 && selectedCats[0] === String(c.id);
              return (
                <Chip key={c.id} active={on} onClick={() => { setSelectedCats([String(c.id)]); resetPage(); }}>
                  {c.name}
                </Chip>
              );
            })}
          </div>
        </div>

        {/* ── Mobile sticky toolbar ── */}
        {isMobile && (
          <div style={{
            position:"sticky", top:0, zIndex: drawerOpen ? 10 : 90, marginTop:12,
            background:"rgba(255,255,255,.96)", backdropFilter:"blur(8px)",
            padding:"10px 12px", borderBottom:`1px solid ${THEME.line}`,
            boxShadow:"0 4px 14px rgba(15,23,42,.05)", display:"flex", gap:8, alignItems:"center",
          }}>
            <button onClick={() => setDrawerOpen(true)} style={{
              display:"inline-flex", alignItems:"center", gap:6, padding:"8px 12px", borderRadius:10,
              border: activeCount ? "none" : `1.5px solid ${THEME.line}`,
              background: activeCount ? GRAD_GREEN : "#fff",
              color: activeCount ? "#fff" : "#334155",
              fontSize:12.5, fontWeight:900, cursor:"pointer", fontFamily:"inherit", flexShrink:0,
            }}>
              <Icon d={P.filter} size={13} stroke={activeCount ? "#fff" : "#334155"}/>
              Filters{activeCount > 0 && ` (${activeCount})`}
            </button>

            <div style={{ position:"relative", flex:1, minWidth:0 }}>
              <button onClick={() => setSortDropOpen(o => !o)} style={{
                width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", gap:6,
                padding:"8px 12px", background:"#fff", border:`1.5px solid ${THEME.line}`, borderRadius:10,
                fontSize:12.5, fontWeight:800, color:"#334155", cursor:"pointer", fontFamily:"inherit",
              }}>
                <span style={{ display:"flex", alignItems:"center", gap:6, minWidth:0, overflow:"hidden" }}>
                  <Icon d={P.sort} size={13}/>
                  <span style={{ overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {SORT_OPTIONS.find(o => o.value === sortBy)?.label || "Sort"}
                  </span>
                </span>
                <Icon d={P.down} size={12} stroke="#94A3B8"/>
              </button>
              {sortDropOpen && (
                <>
                  <div style={{ position:"fixed", inset:0, zIndex:10 }} onClick={() => setSortDropOpen(false)}/>
                  <div style={{
                    position:"absolute", top:"calc(100% + 6px)", left:0, right:0, zIndex:20,
                    background:"#fff", border:`1px solid ${THEME.line}`, borderRadius:14,
                    boxShadow:"0 12px 32px rgba(15,23,42,.16)", overflow:"hidden",
                  }}>
                    {SORT_OPTIONS.map(opt => (
                      <button key={opt.value} onClick={() => { setSortBy(opt.value); setSortDropOpen(false); resetPage(); }} style={{
                        display:"block", width:"100%", textAlign:"left", padding:"11px 14px",
                        fontSize:13.5, background: sortBy === opt.value ? "#F0FAE8" : "#fff",
                        color: sortBy === opt.value ? THEME.greenDark : "#334155",
                        fontWeight: sortBy === opt.value ? 900 : 600,
                        border:"none", cursor:"pointer", fontFamily:"inherit",
                      }}>{opt.label}</button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div style={{ display:"flex", border:`1.5px solid ${THEME.line}`, borderRadius:10, overflow:"hidden", flexShrink:0, background:"#fff" }}>
              {[["grid", P.grid], ["list", P.list]].map(([v, d]) => (
                <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} style={{
                  padding:"8px 9px", border:"none", background: view === v ? GRAD_GREEN : "transparent",
                  color: view === v ? "#fff" : "#94A3B8", cursor:"pointer", display:"flex", alignItems:"center",
                }}><Icon d={d} size={14} stroke={view === v ? "#fff" : "#94A3B8"}/></button>
              ))}
            </div>
          </div>
        )}

        {/* ── Active filters row ── */}
        {(activeFilters.length > 0 || searchQuery) && (
          <div style={{ maxWidth:1400, margin:"16px auto 0", padding: isMobile ? "0 12px" : "0 24px", display:"flex", flexWrap:"wrap", gap:8, alignItems:"center" }}>
            <span style={{ fontSize:12, color:THEME.muted, fontWeight:800 }}>Active:</span>
            {searchQuery && <ActiveChip label={`"${searchQuery}"`} onRemove={() => { setSearchParams({}); setSearchInput(""); resetPage(); }}/>}
            {activeFilters.map(f => <ActiveChip key={f.key} label={f.label} onRemove={f.remove}/>)}
            <button onClick={clearAllFilters} style={{ fontSize:12, color:"#DC2626", background:"none", border:"none", cursor:"pointer", fontWeight:800, textDecoration:"underline", fontFamily:"inherit" }}>Clear all</button>
          </div>
        )}

        {/* ── Main layout ── */}
        <div style={{
          maxWidth:1400, margin:"20px auto 0", padding: isMobile ? "0 12px 90px" : "0 24px 48px",
          display:"flex", gap: isMobile ? 0 : 22, alignItems:"flex-start",
        }}>

          {/* Desktop: toggle + sidebar */}
          {!isMobile && (
            <FilterPanel isMobile={false} open={sidebarOpen} onClose={() => {}} {...filterBodyProps}/>
          )}

          <div style={{ flex:1, minWidth:0 }}>

            {/* Desktop toolbar */}
            {!isMobile && (
              <div style={{
                display:"flex", alignItems:"center", gap:10, marginBottom:16,
                background:"#fff", borderRadius:14, padding:"10px 14px",
                border:`1px solid ${THEME.line}`, boxShadow:"0 2px 8px rgba(15,23,42,.04)",
              }}>
                <button onClick={() => setSidebarOpen(o => !o)} style={{
                  display:"inline-flex", alignItems:"center", gap:6, padding:"7px 12px",
                  background:"#F1F5F9", border:"none", borderRadius:10, cursor:"pointer",
                  fontSize:12, fontWeight:800, color:"#475569", fontFamily:"inherit",
                }}>
                  <Icon d={P.sidebar} size={13} stroke="#475569"/> {sidebarOpen ? "Hide filters" : "Show filters"}
                </button>
                <div style={{ flex:1 }}/>
                {!isDefaultView && (
                  <span style={{ fontSize:12, color:"#94A3B8", fontWeight:700, whiteSpace:"nowrap" }}>
                    {loading ? "…" : `${(currentPage-1)*PER_PAGE+1}–${Math.min(currentPage*PER_PAGE, sorted.length)} of ${sorted.length}`}
                  </span>
                )}
                {!isDefaultView && (
                  <div style={{ position:"relative" }}>
                    <button onClick={() => setSortDropOpen(o => !o)} style={{
                      display:"inline-flex", alignItems:"center", gap:6, padding:"8px 12px",
                      background:"#fff", border:`1.5px solid ${THEME.line}`, borderRadius:10,
                      fontSize:12, fontWeight:800, color:"#334155", cursor:"pointer", fontFamily:"inherit", whiteSpace:"nowrap",
                    }}>
                      <Icon d={P.sort} size={13}/> {SORT_OPTIONS.find(o => o.value === sortBy)?.label || "Sort"} <Icon d={P.down} size={11} stroke="#94A3B8"/>
                    </button>
                    {sortDropOpen && (
                      <>
                        <div style={{ position:"fixed", inset:0, zIndex:10 }} onClick={() => setSortDropOpen(false)}/>
                        <div style={{
                          position:"absolute", top:"calc(100% + 6px)", right:0, zIndex:20, minWidth:210,
                          background:"#fff", border:`1px solid ${THEME.line}`, borderRadius:14,
                          boxShadow:"0 12px 32px rgba(15,23,42,.14)", overflow:"hidden",
                        }}>
                          {SORT_OPTIONS.map(opt => (
                            <button key={opt.value} onClick={() => { setSortBy(opt.value); setSortDropOpen(false); resetPage(); }} style={{
                              display:"block", width:"100%", textAlign:"left", padding:"10px 14px",
                              fontSize:13, background: sortBy === opt.value ? "#F0FAE8" : "#fff",
                              color: sortBy === opt.value ? THEME.greenDark : "#334155",
                              fontWeight: sortBy === opt.value ? 900 : 600,
                              border:"none", cursor:"pointer", fontFamily:"inherit",
                            }}>{opt.label}</button>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                )}
                <div style={{ display:"flex", border:`1.5px solid ${THEME.line}`, borderRadius:10, overflow:"hidden", background:"#fff" }}>
                  {[["grid", P.grid], ["list", P.list]].map(([v, d]) => (
                    <button key={v} onClick={() => setView(v)} aria-label={`${v} view`} style={{
                      padding:"7px 10px", border:"none", background: view === v ? GRAD_GREEN : "transparent",
                      color: view === v ? "#fff" : "#94A3B8", cursor:"pointer", display:"flex", alignItems:"center",
                    }}><Icon d={d} size={14} stroke={view === v ? "#fff" : "#94A3B8"}/></button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Content ── */}
            {loading ? (
              <div style={{ display:"grid", gridTemplateColumns: view === "list" ? "1fr" : gridCols, gap: isMobile ? 10 : 16 }}>
                {[...Array(isMobile ? 6 : 12)].map((_, i) => <SkeletonCard key={i} isMobile={isMobile}/>)}
              </div>

            ) : isDefaultView ? (
              <div style={{ display:"flex", flexDirection:"column", gap: isMobile ? 26 : 36 }}>
                {defaultViewGroups.length === 0 ? (
                  <div style={{ textAlign:"center", padding:"60px 20px", background:"#fff", borderRadius:18, border:`1px solid ${THEME.line}` }}>
                    <div style={{ fontSize:48, marginBottom:12 }}>📦</div>
                    <h3 style={{ fontSize:18, fontWeight:900, color:THEME.ink, margin:"0 0 6px" }}>No products yet</h3>
                    <p style={{ fontSize:13, color:"#94A3B8", margin:0 }}>Check back soon!</p>
                  </div>
                ) : defaultViewGroups.map(({ cat, products, totalCount }) => (
                  <div key={cat.id} style={{ animation:"gfFadeUp .35s ease both" }}>
                    <CategoryRowHeader name={cat.name} totalCount={totalCount}
                      onViewAll={() => handleViewAllCategory(cat.id)}/>
                    {(cat.subCategories || []).filter(s => s.isActive !== false).length > 0 && (
                      <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:14 }}>
                        {(cat.subCategories || []).filter(s => s.isActive !== false).map(sub => (
                          <button key={sub.id} className="gf-pill-btn"
                            onClick={() => { setSelectedCats([String(sub.id)]); resetPage(); }} style={{
                              fontSize:12, fontWeight:800, color:THEME.greenDark, background:"#F0FAE8",
                              border:"1px solid #D3EFB8", borderRadius:999, padding:"5px 12px", cursor:"pointer", fontFamily:"inherit",
                            }}>
                            {sub.name} ({catCounts[sub.id] || 0})
                          </button>
                        ))}
                      </div>
                    )}
                    <div style={{ display:"grid", gridTemplateColumns: view === "list" ? "1fr" : gridCols, gap: isMobile ? 10 : 16 }}>
                      {products.map((p, i) => <ProductCard key={p.id || i} product={p} view={view} isMobile={isMobile}/>)}
                    </div>
                  </div>
                ))}
              </div>

            ) : paginated.length === 0 ? (
              <div style={{ textAlign:"center", padding:"60px 20px", background:"#fff", borderRadius:18, border:`1px solid ${THEME.line}` }}>
                <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
                <h3 style={{ fontSize:18, fontWeight:900, color:THEME.ink, margin:"0 0 6px" }}>No products found</h3>
                <p style={{ fontSize:13, color:"#94A3B8", margin:"0 0 16px" }}>Try adjusting your filters</p>
                <button onClick={clearAllFilters} style={{ padding:"11px 24px", background:GRAD_GREEN, color:"#fff", border:"none", borderRadius:12, fontSize:13, fontWeight:900, cursor:"pointer", fontFamily:"inherit" }}>
                  Clear all filters
                </button>
              </div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns: view === "list" ? "1fr" : gridCols, gap: isMobile ? 10 : 16 }}>
                {paginated.map((p, i) => <ProductCard key={p.id || i} product={p} view={view} isMobile={isMobile}/>)}
              </div>
            )}

            {/* ── Pagination ── */}
            {!loading && !isDefaultView && totalPages > 1 && (
              <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap: isMobile ? 4 : 6, marginTop:26, flexWrap:"wrap" }}>
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} style={{
                  padding: isMobile ? "8px 11px" : "8px 14px", border:`1.5px solid ${THEME.line}`, borderRadius:10,
                  background:"#fff", cursor: currentPage === 1 ? "not-allowed" : "pointer", fontSize:12, fontWeight:800,
                  color: currentPage === 1 ? "#CBD5E1" : "#334155", fontFamily:"inherit",
                }}>← {!isMobile && "Prev"}</button>

                {currentPage > 3 && <>
                  <button onClick={() => setCurrentPage(1)} style={paginBtnStyle(false, isMobile)}>1</button>
                  {currentPage > 4 && <span style={{ color:"#94A3B8" }}>…</span>}
                </>}

                {pageRange().map(n => (
                  <button key={n} onClick={() => setCurrentPage(n)} style={paginBtnStyle(n === currentPage, isMobile)}>{n}</button>
                ))}

                {currentPage < totalPages - 2 && <>
                  {currentPage < totalPages - 3 && <span style={{ color:"#94A3B8" }}>…</span>}
                  <button onClick={() => setCurrentPage(totalPages)} style={paginBtnStyle(totalPages === currentPage, isMobile)}>{totalPages}</button>
                </>}

                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} style={{
                  padding: isMobile ? "8px 11px" : "8px 14px", border:`1.5px solid ${THEME.line}`, borderRadius:10,
                  background:"#fff", cursor: currentPage === totalPages ? "not-allowed" : "pointer", fontSize:12, fontWeight:800,
                  color: currentPage === totalPages ? "#CBD5E1" : "#334155", fontFamily:"inherit",
                }}>{!isMobile && "Next"} →</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile bottom sheet filters */}
      {isMobile && <FilterPanel isMobile open={drawerOpen} onClose={() => setDrawerOpen(false)} {...filterBodyProps}/>}
    </>
  );
}

const paginBtnStyle = (active, isMobile) => ({
  width: isMobile ? 34 : 38, height: isMobile ? 34 : 38,
  border: `1.5px solid ${active ? THEME.green : THEME.line}`,
  borderRadius:10, background: active ? GRAD_GREEN : "#fff",
  color: active ? "#fff" : "#475569", cursor:"pointer", fontSize:13,
  fontWeight: active ? 900 : 600, fontFamily:"inherit", transition:"all .15s",
});