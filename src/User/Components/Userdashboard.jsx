import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ChangePasswordTab from "../Pages/Changepasswordtab";
import UserSupportTicket from "../Pages/Usersupportticket";
import UserProfile from "../Pages/Userprofile";
import OrderHistoryTab from "./Orderhistorytab";
import ProductCard from "./ProductCard";

// ─── Brand (Goldfruit logo: green → lime, blue → sky) ─────────────────────────
const BRAND = {
  green: "#3FAE1F",
  greenDark: "#2B8A12",
  lime: "#8FD400",
  blue: "#0B5FD1",
  sky: "#12B5FF",
  ink: "#0F172A",
  muted: "#64748B",
  soft: "#94A3B8",
  line: "#E6EDF5",
  bg: "#F4F7FB",
};
const GRAD_GREEN = `linear-gradient(135deg, ${BRAND.green}, ${BRAND.lime})`;
const GRAD_BLUE  = `linear-gradient(135deg, ${BRAND.blue}, ${BRAND.sky})`;
const GRAD_HERO  = `linear-gradient(120deg, ${BRAND.blue} 0%, ${BRAND.sky} 40%, ${BRAND.green} 78%, ${BRAND.lime} 100%)`;

// ─── API utils (unchanged) ────────────────────────────────────────────────────
const API_URL = import.meta.env.VITE_API_URL;
const getToken = () => localStorage.getItem("userToken");
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const fetchCart = async () => (await fetch(`${API_URL}/api/cart`, { headers: authHeaders() })).json();
const fetchWishlist = async () => (await fetch(`${API_URL}/api/wishlist`, { headers: authHeaders() })).json();
const fetchOrders = async () => (await fetch(`${API_URL}/api/orders/my`, { headers: authHeaders() })).json();
const fetchProfile = async () => (await fetch(`${API_URL}/api/user/me`, { headers: authHeaders() })).json();
const fetchRecentlyViewed = async () =>
  (await fetch(`${API_URL}/api/user/recently-viewed`, { headers: authHeaders() })).json().catch(() => ({ products: [] }));

const fetchAddresses = async () => (await fetch(`${API_URL}/api/address`, { headers: authHeaders() })).json();
const apiAddAddress = async (data) => (await fetch(`${API_URL}/api/address`, { method: "POST", headers: authHeaders(), body: JSON.stringify(data) })).json();
const apiUpdateAddress = async (id, data) => (await fetch(`${API_URL}/api/address/${id}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify(data) })).json();
const apiDeleteAddress = async (id) => (await fetch(`${API_URL}/api/address/${id}`, { method: "DELETE", headers: authHeaders() })).json();
const apiSetDefaultAddress = async (id) => (await fetch(`${API_URL}/api/address/${id}/set-default`, { method: "PATCH", headers: authHeaders() })).json();

const apiUpdateCartItem = async (productId, quantity) => {
  const res = await fetch(`${API_URL}/api/cart/update/${productId}`, { method: "PUT", headers: authHeaders(), body: JSON.stringify({ quantity }) });
  const data = await res.json();
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: data }));
  return data;
};
const apiRemoveFromCart = async (productId) => {
  const res = await fetch(`${API_URL}/api/cart/remove/${productId}`, { method: "DELETE", headers: authHeaders() });
  const data = await res.json();
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: data }));
  return data;
};
const apiAddToCart = async (productId, quantity = 1) => {
  const res = await fetch(`${API_URL}/api/cart/add`, { method: "POST", headers: authHeaders(), body: JSON.stringify({ productId, quantity }) });
  const data = await res.json();
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: data }));
  return data;
};
const apiRemoveFromWishlist = async (productId) => {
  const res = await fetch(`${API_URL}/api/wishlist/remove/${productId}`, { method: "DELETE", headers: authHeaders() });
  const data = await res.json();
  window.dispatchEvent(new CustomEvent("wishlist-updated", { detail: data }));
  return data;
};

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, color = "currentColor", fill = "none", sw = 1.9 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {Array.isArray(d) ? d.map((p, i) => <path key={i} d={p} />) : <path d={d} />}
  </svg>
);

const P = {
  dash:    ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M14 14h7v7h-7z", "M3 14h7v7H3z"],
  order:   ["M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2", "M9 5a2 2 0 002 2h2a2 2 0 002-2", "M9 12h6", "M9 16h4"],
  heart:   "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z",
  user:    ["M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2", "M12 11a4 4 0 100-8 4 4 0 000 8z"],
  pin:     ["M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1118 0z", "M12 13a3 3 0 100-6 3 3 0 000 6z"],
  support: ["M3 18v-6a9 9 0 0118 0v6", "M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3z", "M3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z"],
  lock:    ["M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z", "M7 11V7a5 5 0 0110 0v4"],
  logout:  ["M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4", "M16 17l5-5-5-5", "M21 12H9"],
  cart:    ["M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z", "M3 6h18", "M16 10a4 4 0 01-8 0"],
  box:     ["M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z", "M3.27 6.96L12 12.01l8.73-5.05", "M12 22.08V12"],
  chevR:   "M9 18l6-6-6-6",
  arrowR:  "M5 12h14M12 5l7 7-7 7",
  edit:    ["M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7", "M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"],
  trash:   ["M3 6h18", "M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6", "M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2"],
  home:    ["M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z", "M9 22V12h6v10"],
  work:    "M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z",
  menu:    ["M3 12h18", "M3 6h18", "M3 18h18"],
  locate:  ["M12 2v3M12 19v3M2 12h3M19 12h3"],
  voucher: ["M20 12v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2", "M20 12V6a2 2 0 00-2-2H6a2 2 0 00-2 2v6", "M12 12v8", "M8 8h.01", "M16 8h.01"],
  check:   "M20 6L9 17l-5-5",
};

const StarFill = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="#F59E0B" stroke="#F59E0B" strokeWidth="1">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const Spinner = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" style={{ animation: "udSpin .7s linear infinite" }}>
    <path d="M12 2a10 10 0 0110 10" />
  </svg>
);

// ─── Hooks ────────────────────────────────────────────────────────────────────
const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(typeof window !== "undefined" ? window.innerWidth < 768 : false);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
};

// ─── Small UI pieces ──────────────────────────────────────────────────────────
const Card = ({ children, style, ...rest }) => (
  <div style={{
    background: "#fff", borderRadius: 18, border: `1px solid ${BRAND.line}`,
    boxShadow: "0 2px 12px rgba(15,23,42,0.05)", ...style,
  }} {...rest}>{children}</div>
);

const SectionTitle = ({ children, right }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, padding: "16px 18px", borderBottom: `1px solid ${BRAND.line}` }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <span style={{ width: 4, height: 18, borderRadius: 3, background: `linear-gradient(${BRAND.green}, ${BRAND.blue})` }} />
      <h2 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: BRAND.ink }}>{children}</h2>
    </div>
    {right}
  </div>
);

const Pill = ({ children, tone = "green" }) => {
  const tones = {
    green: { bg: "#F0FAE8", fg: BRAND.greenDark, bd: "#D3EFB8" },
    blue:  { bg: "#EAF3FF", fg: BRAND.blue, bd: "#CFE3FF" },
    dark:  { bg: "#1E293B", fg: "#fff", bd: "transparent" },
    red:   { bg: "#FEF2F2", fg: "#DC2626", bd: "#FECACA" },
  }[tone];
  return (
    <span style={{ fontSize: 10, fontWeight: 900, letterSpacing: 0.4, padding: "3px 8px", borderRadius: 999, background: tones.bg, color: tones.fg, border: `1px solid ${tones.bd}` }}>
      {children}
    </span>
  );
};

const StatCard = ({ value, label, icon, color }) => (
  <div style={{
    background: "#fff", borderRadius: 16, border: `1px solid ${BRAND.line}`,
    boxShadow: "0 2px 10px rgba(15,23,42,0.04)", padding: "14px 16px",
    display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, minWidth: 0,
    position: "relative", overflow: "hidden",
  }}>
    <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 4, background: color }} />
    <div style={{ minWidth: 0 }}>
      <div style={{ fontSize: 24, fontWeight: 900, color: BRAND.ink, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 11.5, color: BRAND.muted, marginTop: 6, fontWeight: 700 }}>{label}</div>
    </div>
    <div style={{ width: 38, height: 38, borderRadius: 12, background: `${color}1A`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, color }}>
      {icon}
    </div>
  </div>
);

const Toast = ({ message, type, onDone }) => {
  useEffect(() => { const t = setTimeout(onDone, 2800); return () => clearTimeout(t); }, [onDone]);
  return (
    <div style={{
      position: "fixed", bottom: 90, right: 16, zIndex: 9999,
      display: "flex", alignItems: "center", gap: 10,
      background: type === "success" ? GRAD_GREEN : "linear-gradient(135deg,#DC2626,#EF4444)",
      color: "#fff", padding: "12px 18px", borderRadius: 14,
      fontSize: 13, fontWeight: 800, boxShadow: "0 12px 30px rgba(15,23,42,0.22)",
      animation: "udFadeIn .25s ease", maxWidth: "calc(100vw - 32px)",
    }}>
      {message}
    </div>
  );
};

const Skeleton = ({ w = "100%", h = 12, r = 6, style }) => (
  <div style={{
    width: w, height: h, borderRadius: r,
    background: "linear-gradient(90deg,#EEF2F7 25%,#F8FAFC 50%,#EEF2F7 75%)",
    backgroundSize: "200% 100%", animation: "udShimmer 1.3s linear infinite", ...style,
  }} />
);

// ─── Cart Item Row ────────────────────────────────────────────────────────────
const CartItemRow = ({ item, onQtyChange, onRemove }) => {
  const product = item.product || item;
  const oldPrice = Number(product.mrp ?? product.oldPrice ?? product.buyingPrice ?? 0);
  const price    = Number(product.sellingPrice ?? product.discountPrice ?? product.price ?? 0);
  const name     = product.name || "Product";
  const image    = product.image || product.thumbnail || product.images?.[0];
  const discount = oldPrice ? Math.round((1 - price / oldPrice) * 100) : null;
  const qty      = item.quantity || 1;

  const qtyBtn = {
    width: 28, height: 28, border: `1px solid ${BRAND.line}`, borderRadius: 8,
    background: "#fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 16, fontWeight: 800, color: BRAND.ink, fontFamily: "inherit",
  };

  return (
    <div style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: `1px solid ${BRAND.line}`, alignItems: "center" }}>
      <div style={{ width: 60, height: 60, borderRadius: 12, overflow: "hidden", background: "linear-gradient(160deg,#EEF8FF,#F1FAE6)", flexShrink: 0 }}>
        {image
          ? <img src={image} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🛒</div>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: BRAND.ink, lineHeight: 1.35, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4, flexWrap: "wrap" }}>
          <span style={{ fontSize: 14, fontWeight: 900, color: BRAND.greenDark }}>AED {price.toFixed(2)}</span>
          {oldPrice > 0 && <span style={{ fontSize: 11, color: BRAND.soft, textDecoration: "line-through" }}>AED {oldPrice.toFixed(2)}</span>}
          {discount > 0 && <Pill tone="green">{discount}% OFF</Pill>}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0, background: "#F8FAFC", padding: 4, borderRadius: 10, border: `1px solid ${BRAND.line}` }}>
        <button onClick={() => qty > 1 ? onQtyChange(product.id, qty - 1) : onRemove(product.id)} style={qtyBtn}>−</button>
        <span style={{ minWidth: 22, textAlign: "center", fontSize: 13, fontWeight: 900, color: BRAND.ink }}>{qty}</span>
        <button onClick={() => onQtyChange(product.id, qty + 1)} style={qtyBtn}>+</button>
      </div>
    </div>
  );
};

// ─── Recently Viewed Card ─────────────────────────────────────────────────────
const RecentCard = ({ product }) => {
  const oldPrice = Number(product.mrp ?? product.oldPrice ?? product.buyingPrice ?? 0);
  const price    = Number(product.sellingPrice ?? product.discountPrice ?? product.price ?? 0);
  const name     = product.name || "Product";
  const image    = product.image || product.thumbnail || product.images?.[0];
  const rating   = Number(product.rating || 0);
  const reviews  = product.reviews || product.reviewCount || 0;
  const sold     = product.sold || product.soldCount || 0;
  const discount = oldPrice ? Math.round((1 - price / oldPrice) * 100) : null;

  return (
    <div style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: `1px solid ${BRAND.line}`, alignItems: "center" }}>
      <div style={{ width: 54, height: 54, borderRadius: 12, overflow: "hidden", background: "linear-gradient(160deg,#EEF8FF,#F1FAE6)", flexShrink: 0 }}>
        {image
          ? <img src={image} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>📦</div>}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 800, color: BRAND.ink, lineHeight: 1.3, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{name}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12.5, fontWeight: 900, color: BRAND.greenDark }}>AED {price.toFixed(2)}</span>
          {oldPrice > 0 && <span style={{ fontSize: 10, color: BRAND.soft, textDecoration: "line-through" }}>AED {oldPrice.toFixed(2)}</span>}
          {discount > 0 && <Pill tone="red">{discount}% OFF</Pill>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3, fontSize: 10.5, color: BRAND.muted }}>
          <StarFill size={11} />
          <span style={{ fontWeight: 700 }}>{rating.toFixed(1)}</span>
          <span>({reviews})</span>
          <span style={{ color: "#CBD5E1" }}>•</span>
          <span>{sold} sold</span>
        </div>
      </div>
    </div>
  );
};

// ─── Address Form Modal ───────────────────────────────────────────────────────
const EMPTY_FORM = { name: "", phone: "", altPhone: "", city: "", house: "", road: "", landmark: "", type: "Home", isDefault: false };

const fieldStyle = (hasErr) => ({
  width: "100%", padding: "11px 13px", border: `1.5px solid ${hasErr ? "#EF4444" : BRAND.line}`,
  borderRadius: 12, fontSize: 13.5, color: BRAND.ink, background: "#F8FAFC", fontFamily: "inherit",
  outline: "none", boxSizing: "border-box", transition: "border-color .15s, background .15s",
});

const FieldLabel = ({ children, required }) => (
  <label style={{ fontSize: 11.5, fontWeight: 900, color: "#475569", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, display: "block" }}>
    {children}{required && <span style={{ color: "#EF4444" }}> *</span>}
  </label>
);

const AddressFormModal = ({ initial, onSave, onClose, saving }) => {
  const [form, setForm] = useState(initial || EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [locating, setLocating] = useState(false);

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Full name is required";
    if (!form.phone.trim()) e.phone = "Phone number is required";
    if (!form.city.trim()) e.city = "City is required";
    if (!form.house.trim()) e.house = "House/Building is required";
    if (!form.road.trim()) e.road = "Road/Area is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => { if (validate()) onSave(form); };

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`);
        const data = await resp.json();
        const addr = data.address || {};
        setForm(f => ({
          ...f,
          city: addr.city || addr.town || addr.village || f.city,
          road: addr.road || addr.suburb || f.road,
        }));
      } catch { } finally { setLocating(false); }
    }, () => setLocating(false));
  };

  const focusOn  = (e) => { e.target.style.borderColor = BRAND.green; e.target.style.background = "#fff"; };
  const focusOff = (err) => (e) => { e.target.style.borderColor = err ? "#EF4444" : BRAND.line; e.target.style.background = "#F8FAFC"; };

  const ErrText = ({ msg }) => msg ? <div style={{ fontSize: 11, color: "#EF4444", marginTop: 4, fontWeight: 700 }}>{msg}</div> : null;

  const typeBtn = (t) => {
    const on = form.type === t;
    const iconPath = t === "Home" ? P.home : t === "Work" ? P.work : P.pin;
    return (
      <button key={t} type="button" onClick={() => set("type", t)} style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        padding: "9px 6px", border: `1.5px solid ${on ? BRAND.green : BRAND.line}`, borderRadius: 12,
        background: on ? "#F0FAE8" : "#fff", color: on ? BRAND.greenDark : BRAND.muted,
        fontSize: 12.5, fontWeight: 800, cursor: "pointer", fontFamily: "inherit",
      }}>
        <Icon d={iconPath} size={14} color={on ? BRAND.green : BRAND.soft} />
        {t}
      </button>
    );
  };

  return (
    <div
      style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(15,23,42,0.5)", backdropFilter: "blur(3px)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div style={{
        background: "#fff", borderRadius: "24px 24px 0 0", width: "100%", maxWidth: 620,
        maxHeight: "94vh", overflowY: "auto", boxShadow: "0 -12px 40px rgba(15,23,42,0.2)",
        animation: "udSlideUp .28s ease",
      }}>
        <div style={{ height: 6, background: GRAD_HERO, borderRadius: "24px 24px 0 0" }} />

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderBottom: `1px solid ${BRAND.line}`, position: "sticky", top: 0, background: "#fff", zIndex: 1 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: BRAND.ink }}>
            {initial ? "Edit Address" : "Add New Address"}
          </h2>
          <button onClick={onClose} aria-label="Close" style={{ width: 34, height: 34, borderRadius: "50%", border: "none", background: "#F1F5F9", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: "#475569" }}>
            <Icon d={["M18 6L6 18", "M6 6l12 12"]} size={15} />
          </button>
        </div>

        <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <FieldLabel required>Full Name</FieldLabel>
            <input style={fieldStyle(errors.name)} placeholder="Full name" value={form.name} onChange={e => set("name", e.target.value)}
              onFocus={focusOn} onBlur={focusOff(errors.name)} />
            <ErrText msg={errors.name} />
          </div>

          <div>
            <FieldLabel required>Phone Number</FieldLabel>
            <input style={fieldStyle(errors.phone)} placeholder="Phone number" value={form.phone} onChange={e => set("phone", e.target.value)}
              onFocus={focusOn} onBlur={focusOff(errors.phone)} />
            <ErrText msg={errors.phone} />
          </div>

          <div>
            <button type="button" onClick={() => set("_showAlt", !form._showAlt)} style={{ background: "none", border: "none", color: BRAND.blue, fontSize: 13, fontWeight: 800, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>
              + {form._showAlt ? "Hide" : "Add"} alternate phone
            </button>
            {form._showAlt && (
              <input style={{ ...fieldStyle(false), marginTop: 8 }} placeholder="Alternate phone number" value={form.altPhone} onChange={e => set("altPhone", e.target.value)}
                onFocus={focusOn} onBlur={focusOff(false)} />
            )}
          </div>

          <button type="button" onClick={useMyLocation} disabled={locating} style={{
            width: "100%", padding: "12px", background: GRAD_BLUE, color: "#fff", border: "none",
            borderRadius: 12, fontSize: 13, fontWeight: 900, cursor: locating ? "not-allowed" : "pointer",
            fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
            boxShadow: "0 8px 18px rgba(11,95,209,.25)",
          }}>
            {locating ? <><Spinner size={14} /> Locating…</> : <><Icon d={P.locate} size={15} color="#fff" /> Use my location</>}
          </button>

          <div>
            <FieldLabel required>City</FieldLabel>
            <input style={fieldStyle(errors.city)} placeholder="City" value={form.city} onChange={e => set("city", e.target.value)}
              onFocus={focusOn} onBlur={focusOff(errors.city)} />
            <ErrText msg={errors.city} />
          </div>

          <div>
            <FieldLabel required>House No., Building Name</FieldLabel>
            <input style={fieldStyle(errors.house)} placeholder="House no., building name" value={form.house} onChange={e => set("house", e.target.value)}
              onFocus={focusOn} onBlur={focusOff(errors.house)} />
            <ErrText msg={errors.house} />
          </div>

          <div>
            <FieldLabel required>Road Name, Area, Colony</FieldLabel>
            <input style={fieldStyle(errors.road)} placeholder="Road name, area, colony" value={form.road} onChange={e => set("road", e.target.value)}
              onFocus={focusOn} onBlur={focusOff(errors.road)} />
            <ErrText msg={errors.road} />
          </div>

          <div>
            <button type="button" onClick={() => set("_showLandmark", !form._showLandmark)} style={{ background: "none", border: "none", color: BRAND.blue, fontSize: 13, fontWeight: 800, cursor: "pointer", padding: 0, fontFamily: "inherit" }}>
              + {form._showLandmark ? "Hide" : "Add"} landmark
            </button>
            {form._showLandmark && (
              <input style={{ ...fieldStyle(false), marginTop: 8 }} placeholder="Landmark (optional)" value={form.landmark} onChange={e => set("landmark", e.target.value)}
                onFocus={focusOn} onBlur={focusOff(false)} />
            )}
          </div>

          <div>
            <FieldLabel>Type of address</FieldLabel>
            <div style={{ display: "flex", gap: 8 }}>{["Home", "Work", "Other"].map(typeBtn)}</div>
          </div>

          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", padding: "10px 12px", background: "#F8FAFC", borderRadius: 12, border: `1px solid ${BRAND.line}` }}>
            <input type="checkbox" checked={form.isDefault} onChange={e => set("isDefault", e.target.checked)}
              style={{ width: 16, height: 16, accentColor: BRAND.green, cursor: "pointer" }} />
            <span style={{ fontSize: 13, fontWeight: 800, color: BRAND.ink }}>Set as default address</span>
          </label>
        </div>

        <div style={{ padding: "14px 20px 22px", borderTop: `1px solid ${BRAND.line}`, position: "sticky", bottom: 0, background: "#fff" }}>
          <button onClick={handleSubmit} disabled={saving} style={{
            width: "100%", padding: "14px 0", background: GRAD_GREEN, color: "#fff", border: "none", borderRadius: 14,
            fontSize: 14.5, fontWeight: 900, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            boxShadow: "0 10px 24px rgba(63,174,31,.3)", opacity: saving ? .75 : 1,
          }}>
            {saving ? <><Spinner size={16} /> Saving…</> : "Save Address"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Address Card ─────────────────────────────────────────────────────────────
const AddressCard = ({ addr, onEdit, onDelete, onSetDefault, deletingId, settingDefaultId }) => {
  const typeIconPath = addr.type === "Home" ? P.home : addr.type === "Work" ? P.work : P.pin;
  const isDeleting = deletingId === addr.id;
  const isSettingDef = settingDefaultId === addr.id;
  const fullAddress = [addr.house, addr.road, addr.landmark, addr.city].filter(Boolean).join(", ");

  return (
    <Card style={{
      padding: 16, display: "flex", alignItems: "flex-start", gap: 14,
      border: `2px solid ${addr.isDefault ? BRAND.green : BRAND.line}`,
      boxShadow: addr.isDefault ? "0 8px 22px rgba(63,174,31,0.14)" : "0 2px 10px rgba(15,23,42,0.04)",
    }}>
      <div style={{
        width: 46, height: 46, borderRadius: 14, flexShrink: 0,
        background: addr.isDefault ? "#F0FAE8" : "#F8FAFC",
        border: `1.5px solid ${addr.isDefault ? "#D3EFB8" : BRAND.line}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Icon d={typeIconPath} size={20} color={addr.isDefault ? BRAND.green : BRAND.soft} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
          <span style={{ fontSize: 14.5, fontWeight: 900, color: BRAND.ink }}>{addr.name}</span>
          <Pill tone={addr.isDefault ? "green" : "dark"}>{addr.type?.toUpperCase() || "HOME"}</Pill>
          {addr.isDefault && <span style={{ fontSize: 11, fontWeight: 900, color: BRAND.greenDark }}>● Default</span>}
        </div>
        <div style={{ fontSize: 12, color: BRAND.muted, fontWeight: 700 }}>{addr.phone}{addr.altPhone ? `, ${addr.altPhone}` : ""}</div>
        <div style={{ fontSize: 12.5, color: "#334155", lineHeight: 1.6, marginTop: 2 }}>{fullAddress}</div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
          <button onClick={() => onEdit(addr)} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", border: `1.5px solid ${BRAND.green}`,
            borderRadius: 9, background: "#fff", color: BRAND.greenDark, fontSize: 12, fontWeight: 900, cursor: "pointer", fontFamily: "inherit",
          }}>
            <Icon d={P.edit} size={13} color={BRAND.greenDark} /> Edit
          </button>
          <button onClick={() => onDelete(addr.id)} disabled={isDeleting} style={{
            display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", border: "1.5px solid #FECACA",
            borderRadius: 9, background: "#fff", color: "#DC2626", fontSize: 12, fontWeight: 900,
            cursor: isDeleting ? "not-allowed" : "pointer", fontFamily: "inherit",
          }}>
            {isDeleting ? <Spinner size={12} /> : <Icon d={P.trash} size={13} color="#DC2626" />}
            {isDeleting ? "Removing…" : "Remove"}
          </button>
          {!addr.isDefault && (
            <button onClick={() => onSetDefault(addr.id)} disabled={isSettingDef} style={{
              display: "flex", alignItems: "center", gap: 6, padding: "6px 12px", border: `1.5px solid ${BRAND.line}`,
              borderRadius: 9, background: "#fff", color: BRAND.ink, fontSize: 12, fontWeight: 800,
              cursor: isSettingDef ? "not-allowed" : "pointer", fontFamily: "inherit",
            }}>
              {isSettingDef && <Spinner size={12} />}
              {isSettingDef ? "Setting…" : "Set Default"}
            </button>
          )}
        </div>
      </div>
    </Card>
  );
};

// ─── Wishlist Card (fixed: removed undefined variable) ────────────────────────
const WishlistCard = ({ product, onRemove, onAddToCart, removing, addingToCart }) => {
  const image     = product.thumbnail || product.additionalImages?.[0] || product.image || product.images?.[0];
  const oldPrice  = Number(product.mrp ?? product.oldPrice ?? product.buyingPrice ?? 0);
  const price     = Number(product.sellingPrice ?? product.discountPrice ?? product.price ?? 0);
  const hasDiscount = oldPrice > price;
  const discountPct = hasDiscount ? Math.round((1 - price / oldPrice) * 100) : 0;
  const catName   = typeof product.category === "object" ? product.category?.name : product.category || "";
  const unit      = product.unit || "";
  const rating    = Number(product.averageRating ?? product.rating ?? 0);
  const reviewCount = product.reviewCount ?? product.reviews ?? 0;
  const soldCount = product.soldCount ?? product.sold ?? null;
  const stock     = product.stock ?? product.quantity ?? null;

  return (
    <div
      style={{ background: "#fff", borderRadius: 18, overflow: "hidden", border: `1px solid ${BRAND.line}`, boxShadow: "0 2px 12px rgba(15,23,42,0.05)", display: "flex", flexDirection: "column", position: "relative", transition: "transform .25s ease, box-shadow .25s ease" }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 14px 32px rgba(15,23,42,0.12)"; e.currentTarget.style.transform = "translateY(-3px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 12px rgba(15,23,42,0.05)"; e.currentTarget.style.transform = "translateY(0)"; }}
    >
      {hasDiscount && (
        <div style={{ position: "absolute", top: 10, left: 10, zIndex: 2, background: "linear-gradient(135deg,#FF7A2E,#FF4D4D)", color: "#fff", fontSize: 10, fontWeight: 900, padding: "3px 8px", borderRadius: 8 }}>{discountPct}% OFF</div>
      )}
      <button onClick={() => onRemove(product.id)} disabled={removing} title="Remove from wishlist" style={{
        position: "absolute", top: 10, right: 10, zIndex: 2, width: 32, height: 32, borderRadius: "50%",
        background: "#fff", border: "1px solid #FECACA", display: "flex", alignItems: "center", justifyContent: "center",
        cursor: removing ? "not-allowed" : "pointer", boxShadow: "0 4px 12px rgba(15,23,42,0.12)",
      }}>
        {removing ? <Spinner size={12} /> : <Icon d={P.heart} size={14} fill="#E11D48" color="#E11D48" />}
      </button>
      <div style={{ width: "100%", aspectRatio: "1/1", background: "linear-gradient(160deg,#EEF8FF,#F1FAE6)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {image ? <img src={image} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <div style={{ fontSize: 36 }}>📦</div>}
      </div>
      <div style={{ padding: "12px 14px 14px", flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
        {catName && <span style={{ fontSize: 10, fontWeight: 900, color: BRAND.blue, textTransform: "uppercase", letterSpacing: "0.5px" }}>{catName}</span>}
        <p style={{ fontSize: 13.5, fontWeight: 800, color: BRAND.ink, lineHeight: 1.35, margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{product.name}</p>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 11, color: BRAND.muted }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <StarFill size={11} /><span style={{ fontWeight: 800, color: BRAND.ink }}>{rating.toFixed(1)}</span><span>({reviewCount})</span>
          </div>
          {soldCount !== null && <span>Sold <strong>{soldCount}</strong>{stock ? `/${stock}` : ""}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
            <span style={{ fontSize: 16, fontWeight: 900, color: BRAND.greenDark }}>AED {price.toFixed(2)}</span>
            {hasDiscount && <span style={{ fontSize: 11, color: BRAND.soft, textDecoration: "line-through" }}>AED {oldPrice.toFixed(2)}</span>}
          </div>
          {unit && <span style={{ fontSize: 11, color: BRAND.muted, background: "#F1F5F9", padding: "2px 7px", borderRadius: 6, fontWeight: 700 }}>{unit}</span>}
        </div>
        <button onClick={() => onAddToCart(product.id)} disabled={addingToCart} style={{
          marginTop: 6, width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          padding: "10px 0", border: "none", borderRadius: 12,
          background: addingToCart ? "#DCFCE7" : GRAD_GREEN, color: addingToCart ? BRAND.greenDark : "#fff",
          fontSize: 12.5, fontWeight: 900, cursor: addingToCart ? "not-allowed" : "pointer", fontFamily: "inherit",
          boxShadow: addingToCart ? "none" : "0 6px 14px rgba(63,174,31,.28)",
        }}>
          {addingToCart ? <><Spinner size={13} /> Adding…</> : <><Icon d={P.cart} size={14} color="#fff" /> Add to cart</>}
        </button>
      </div>
    </div>
  );
};

// ─── Wishlist Skeleton ────────────────────────────────────────────────────────
const WishlistSkeleton = () => (
  <div className="ud-wishlist-grid">
    {[1, 2, 3, 4].map(i => (
      <div key={i} style={{ background: "#fff", borderRadius: 18, overflow: "hidden", border: `1px solid ${BRAND.line}` }}>
        <Skeleton h={0} style={{ aspectRatio: "1/1", borderRadius: 0 }} />
        <div style={{ padding: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <Skeleton w="50%" h={9} />
          <Skeleton h={13} />
          <Skeleton w="40%" h={9} />
          <Skeleton h={36} r={12} style={{ marginTop: 4 }} />
        </div>
      </div>
    ))}
  </div>
);

// ─── Group cart items by store ────────────────────────────────────────────────
const groupByStore = (items) => {
  const groups = {};
  items.forEach(item => {
    const product = item.product || item;
    const store   = product.store?.name || product.seller?.name || product.storeName || "Store";
    const storeId = product.store?.id || product.seller?.id || store;
    if (!groups[storeId]) groups[storeId] = { name: store, rating: product.store?.rating || 5, items: [] };
    groups[storeId].items.push(item);
  });
  return Object.values(groups);
};

// ─── Mobile Bottom Nav ────────────────────────────────────────────────────────
const BottomNav = ({ activeTab, setActiveTab, wishCount, onMenuOpen }) => {
  const items = [
    { id: "dashboard", label: "Home",     icon: P.dash },
    { id: "orders",    label: "Orders",   icon: P.order },
    { id: "wishlist",  label: "Wishlist", icon: P.heart, badge: wishCount },
    { id: "profile",   label: "Profile",  icon: P.user },
  ];
  const moreActive = ["address", "support", "password"].includes(activeTab);

  return (
    <nav style={{
      position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 500,
      background: "rgba(255,255,255,.97)", backdropFilter: "blur(10px)",
      borderTop: `1px solid ${BRAND.line}`, display: "flex", alignItems: "stretch",
      boxShadow: "0 -8px 24px rgba(15,23,42,0.08)", paddingBottom: "env(safe-area-inset-bottom, 0px)",
    }}>
      {items.map(item => {
        const on = activeTab === item.id;
        return (
          <button key={item.id} onClick={() => setActiveTab(item.id)} style={{
            flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
            gap: 4, padding: "10px 4px 9px", border: "none", background: "transparent",
            color: on ? BRAND.greenDark : BRAND.soft, fontFamily: "inherit", cursor: "pointer",
            position: "relative", fontSize: 10.5, fontWeight: 800,
          }}>
            <Icon d={item.icon} size={20} color={on ? BRAND.green : BRAND.soft} />
            {item.label}
            {item.badge > 0 && (
              <span style={{ position: "absolute", top: 6, right: "calc(50% - 16px)", background: "linear-gradient(135deg,#FF7A2E,#FF4D4D)", color: "#fff", fontSize: 9, fontWeight: 900, borderRadius: 99, padding: "1px 5px", minWidth: 16, textAlign: "center" }}>
                {item.badge}
              </span>
            )}
            {on && <span style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 30, height: 3, background: GRAD_GREEN, borderRadius: "0 0 4px 4px" }} />}
          </button>
        );
      })}
      <button onClick={onMenuOpen} style={{
        flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        gap: 4, padding: "10px 4px 9px", border: "none", background: "transparent",
        color: moreActive ? BRAND.greenDark : BRAND.soft, fontFamily: "inherit", cursor: "pointer", fontSize: 10.5, fontWeight: 800,
      }}>
        <Icon d={P.menu} size={20} color={moreActive ? BRAND.green : BRAND.soft} />
        More
      </button>
    </nav>
  );
};

// ─── Mobile Drawer ────────────────────────────────────────────────────────────
const MobileDrawer = ({ open, onClose, activeTab, setActiveTab, profile, onLogout }) => {
  if (!open) return null;
  const extraItems = [
    { id: "address",  label: "Manage Address",  icon: P.pin },
    { id: "support",  label: "Support Ticket",  icon: P.support },
    { id: "password", label: "Change Password", icon: P.lock },
  ];
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 600, background: "rgba(15,23,42,0.45)", backdropFilter: "blur(2px)" }} />
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 700,
        background: "#fff", borderRadius: "24px 24px 0 0", paddingBottom: "env(safe-area-inset-bottom, 16px)",
        boxShadow: "0 -12px 40px rgba(15,23,42,0.18)", animation: "udSlideUp .25s ease",
      }}>
        <div style={{ width: 44, height: 5, background: "#E2E8F0", borderRadius: 3, margin: "12px auto 16px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 20px 16px", borderBottom: `1px solid ${BRAND.line}`, marginBottom: 6 }}>
          <div style={{ width: 50, height: 50, borderRadius: "50%", background: "#F1F5F9", overflow: "hidden", border: `2px solid ${BRAND.green}`, flexShrink: 0 }}>
            {profile?.avatar
              ? <img src={profile.avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>👤</div>}
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 900, color: BRAND.ink }}>{profile?.name || profile?.fullName || "Demo Customer"}</div>
            <div style={{ fontSize: 12, color: BRAND.soft, fontWeight: 700 }}>{profile?.phone || profile?.phoneNumber || ""}</div>
          </div>
        </div>
        {extraItems.map(item => {
          const on = activeTab === item.id;
          return (
            <button key={item.id} onClick={() => { setActiveTab(item.id); onClose(); }} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", border: "none",
              background: on ? "#F0FAE8" : "transparent", color: on ? BRAND.greenDark : "#334155",
              fontWeight: on ? 900 : 700, fontSize: 14, fontFamily: "inherit", cursor: "pointer",
            }}>
              <Icon d={item.icon} size={18} color={on ? BRAND.green : BRAND.soft} />
              {item.label}
            </button>
          );
        })}
        <button onClick={onLogout} style={{
          width: "100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", border: "none",
          background: "transparent", color: "#DC2626", fontSize: 14, fontWeight: 800, fontFamily: "inherit", cursor: "pointer",
          borderTop: `1px solid ${BRAND.line}`, marginTop: 6,
        }}>
          <Icon d={P.logout} size={18} color="#DC2626" /> Logout
        </button>
      </div>
    </>
  );
};

// ─── Desktop Nav Item ─────────────────────────────────────────────────────────
const NavItem = ({ icon, label, active, onClick, badge }) => (
  <button onClick={onClick} style={{
    width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 14px",
    border: "none", borderRadius: 12, cursor: "pointer", fontFamily: "inherit",
    background: active ? GRAD_GREEN : "transparent",
    color: active ? "#fff" : "#475569", fontWeight: active ? 900 : 700, fontSize: 13.5,
    boxShadow: active ? "0 6px 16px rgba(63,174,31,.28)" : "none", transition: "all .18s", textAlign: "left",
  }}
  onMouseEnter={e => { if (!active) e.currentTarget.style.background = "#F1F8EC"; }}
  onMouseLeave={e => { if (!active) e.currentTarget.style.background = "transparent"; }}>
    <Icon d={icon} size={17} color={active ? "#fff" : BRAND.soft} />
    <span style={{ flex: 1 }}>{label}</span>
    {badge > 0 && (
      <span style={{ background: active ? "rgba(255,255,255,.25)" : GRAD_GREEN, color: "#fff", fontSize: 10, fontWeight: 900, borderRadius: 99, padding: "2px 7px", minWidth: 20, textAlign: "center" }}>
        {badge}
      </span>
    )}
  </button>
);

// ═══════════════════════════════════════════════════════════════════════════
// MAIN DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════
export default function UserDashboard() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab]       = useState("dashboard");
  const [profile, setProfile]           = useState(null);
  const [cartData, setCartData]         = useState({ items: [] });
  const [wishlistData, setWishlistData] = useState({ products: [] });
  const [ordersData, setOrdersData]     = useState([]);
  const [recentViewed, setRecentViewed] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [cartTotal, setCartTotal]       = useState(0);
  const [removingId, setRemovingId]     = useState(null);
  const [addingId, setAddingId]         = useState(null);
  const [toast, setToast]               = useState(null);
  const [addresses, setAddresses]       = useState([]);
  const [addrLoading, setAddrLoading]   = useState(false);
  const [showAddrModal, setShowAddrModal] = useState(false);
  const [editingAddr, setEditingAddr]   = useState(null);
  const [savingAddr, setSavingAddr]     = useState(false);
  const [deletingAddrId, setDeletingAddrId] = useState(null);
  const [settingDefaultId, setSettingDefaultId] = useState(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cart, wishlist, orders, prof, addrs] = await Promise.allSettled([
        fetchCart(), fetchWishlist(), fetchOrders(), fetchProfile(), fetchAddresses(),
      ]);
      if (cart.status === "fulfilled") setCartData(cart.value);
      if (wishlist.status === "fulfilled") setWishlistData(wishlist.value);
      if (orders.status === "fulfilled") setOrdersData(Array.isArray(orders.value) ? orders.value : orders.value?.orders || []);
      if (prof.status === "fulfilled") setProfile(prof.value?.user || prof.value);
      if (addrs.status === "fulfilled") setAddresses(addrs.value?.addresses || []);
      try { const rv = await fetchRecentlyViewed(); setRecentViewed(rv?.products || []); } catch { }
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    const redirect = searchParams.get("redirect");
    if (tab) setActiveTab(tab);
    if (redirect) sessionStorage.setItem("postAddressSaveRedirect", redirect);
  }, [searchParams]);

  useEffect(() => {
    if (activeTab === "address") {
      setAddrLoading(true);
      fetchAddresses()
        .then(data => setAddresses(data?.addresses || []))
        .catch(() => { })
        .finally(() => setAddrLoading(false));
    }
  }, [activeTab]);

  useEffect(() => {
    const items = cartData?.items || [];
    setCartTotal(items.reduce((sum, item) => {
      const p = item.product || item;
      return sum + (p.price || p.buyingPrice || 0) * (item.quantity || 1);
    }, 0));
  }, [cartData]);

  useEffect(() => {
    const handler = (e) => setCartData(e.detail || { items: [] });
    window.addEventListener("cart-updated", handler);
    return () => window.removeEventListener("cart-updated", handler);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      const updated = e.detail?.products || e.detail?.data;
      if (Array.isArray(updated)) setWishlistData(prev => ({ ...prev, products: updated }));
    };
    window.addEventListener("wishlist-updated", handler);
    return () => window.removeEventListener("wishlist-updated", handler);
  }, []);

  const handleQtyChange = async (productId, qty) => setCartData(await apiUpdateCartItem(productId, qty));
  const handleRemoveCart = async (productId) => setCartData(await apiRemoveFromCart(productId));

  const handleRemoveFromWishlist = async (productId) => {
    setRemovingId(productId);
    try {
      await apiRemoveFromWishlist(productId);
      setWishlistData(prev => ({ ...prev, products: (prev.products || []).filter(p => p.id !== productId) }));
      setToast({ message: "Removed from wishlist", type: "remove" });
    } catch {
      setToast({ message: "Failed to remove item", type: "remove" });
    } finally { setRemovingId(null); }
  };

  const handleAddToCart = async (productId) => {
    setAddingId(productId);
    try {
      await apiAddToCart(productId, 1);
      setToast({ message: "Added to cart!", type: "success" });
    } catch {
      setToast({ message: "Failed to add to cart", type: "remove" });
    } finally { setAddingId(null); }
  };

  const handleSaveAddress = async (formData) => {
    setSavingAddr(true);
    try {
      let res;
      if (editingAddr?.id) {
        res = await apiUpdateAddress(editingAddr.id, formData);
      } else {
        res = await apiAddAddress(formData);
      }
      if (res?.success) {
        setAddresses(res.addresses || []);
        setShowAddrModal(false);
        setEditingAddr(null);
        setToast({ message: editingAddr?.id ? "Address updated!" : "Address saved!", type: "success" });

        // Checkout se aaya tha? Wapas bhejo
        const redirectTo = sessionStorage.getItem("postAddressSaveRedirect");
        if (redirectTo) {
          sessionStorage.removeItem("postAddressSaveRedirect");
          setTimeout(() => navigate(`/user/${decodeURIComponent(redirectTo)}`), 800);
        }
      } else {
        setToast({ message: res?.message || "Failed to save address", type: "remove" });
      }
    } catch {
      setToast({ message: "An error occurred", type: "remove" });
    } finally { setSavingAddr(false); }
  };

  const handleDeleteAddress = async (id) => {
    setDeletingAddrId(id);
    try {
      const res = await apiDeleteAddress(id);
      if (res?.success) {
        setAddresses(res.addresses || []);
        setToast({ message: "Address removed", type: "remove" });
      }
    } catch {
      setToast({ message: "Failed to remove address", type: "remove" });
    } finally { setDeletingAddrId(null); }
  };

  const handleSetDefault = async (id) => {
    setSettingDefaultId(id);
    try {
      const res = await apiSetDefaultAddress(id);
      if (res?.success) {
        setAddresses(res.addresses || []);
        setToast({ message: "Default address updated!", type: "success" });
      }
    } catch {
      setToast({ message: "Failed to update default", type: "remove" });
    } finally { setSettingDefaultId(null); }
  };

  const handleEditAddress = (addr) => {
    setEditingAddr(addr);
    setShowAddrModal(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    navigate("/");
  };

  const cartItems    = cartData?.items || [];
  const cartCount    = cartItems.reduce((s, i) => s + (i.quantity || 1), 0);
  const wishProducts = wishlistData?.products || [];
  const wishCount    = wishProducts.length;
  const orderCount   = ordersData.length;
  const ongoingCount = ordersData.filter(o => ["pending", "processing", "shipped"].includes(o.status?.toLowerCase())).length;
  const storeGroups  = groupByStore(cartItems);
  const defaultAddr  = addresses.find(a => a.isDefault) || addresses[0] || null;

  const navItems = [
    { id: "dashboard", label: "Dashboard",       icon: P.dash },
    { id: "orders",    label: "Order History",   icon: P.order },
    { id: "wishlist",  label: "Wishlist",        icon: P.heart,   badge: wishCount },
    { id: "profile",   label: "My Profile",      icon: P.user },
    { id: "address",   label: "Manage Address",  icon: P.pin },
    { id: "support",   label: "Support Ticket",  icon: P.support },
    { id: "password",  label: "Change Password", icon: P.lock },
  ];

  const activeLabel = navItems.find(n => n.id === activeTab)?.label || "Dashboard";
  const displayName = loading ? "Loading…" : profile?.name || profile?.fullName || "Demo Customer";
  const displayPhone = profile?.phone || profile?.phoneNumber || "";
  const avatarNode = (size, fontSize) => (
    <div style={{ width: size, height: size, borderRadius: "50%", background: "#F1F5F9", overflow: "hidden", border: `2px solid ${BRAND.green}`, flexShrink: 0 }}>
      {profile?.avatar
        ? <img src={profile.avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize }}>👤</div>}
    </div>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        * { box-sizing: border-box; }
        body { font-family: 'Nunito', system-ui, sans-serif; background: ${BRAND.bg}; margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-thumb { background: #CBD5E1; border-radius: 6px; }
        @keyframes udFadeIn  { from { opacity:0; transform:translateY(6px) } to { opacity:1; transform:translateY(0) } }
        @keyframes udFadeUp  { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }
        @keyframes udSlideUp { from { opacity:0; transform:translateY(40px) } to { opacity:1; transform:translateY(0) } }
        @keyframes udShimmer { 0% { background-position:200% 0 } 100% { background-position:-200% 0 } }
        @keyframes udSpin    { to { transform:rotate(360deg) } }

        .ud-stat-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; margin-bottom:20px; }
        .ud-dash-grid { display:grid; grid-template-columns:minmax(0,1fr) 320px; gap:18px; align-items:start; }
        .ud-wishlist-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:16px; }

        @media (max-width:1100px) { .ud-dash-grid { grid-template-columns:minmax(0,1fr); } }
        @media (max-width:640px) {
          .ud-stat-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
          .ud-wishlist-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
        }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'Nunito', system-ui, sans-serif", background: BRAND.bg }}>

        {/* ════ DESKTOP SIDEBAR ════ */}
        {!isMobile && (
          <aside style={{
            width: 250, background: "#fff", borderRight: `1px solid ${BRAND.line}`,
            display: "flex", flexDirection: "column", padding: "26px 14px 18px",
            flexShrink: 0, position: "sticky", top: 0, height: "100vh", overflowY: "auto",
          }}>
            <div style={{
              textAlign: "center", padding: "18px 12px 20px", marginBottom: 18, borderRadius: 18,
              background: GRAD_HERO, color: "#fff", boxShadow: "0 10px 24px rgba(11,95,209,.22)",
            }}>
              <div style={{ width: 76, height: 76, borderRadius: "50%", background: "#fff", margin: "0 auto 10px", padding: 3 }}>
                <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#F1F5F9" }}>
                  {profile?.avatar
                    ? <img src={profile.avatar} alt="avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30 }}>👤</div>}
                </div>
              </div>
              <div style={{ fontSize: 14.5, fontWeight: 900 }}>{displayName}</div>
              <div style={{ fontSize: 12, opacity: .9, marginTop: 2, fontWeight: 700 }}>{displayPhone}</div>
            </div>

            <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
              {navItems.map(item => (
                <NavItem key={item.id} icon={item.icon} label={item.label}
                  active={activeTab === item.id} badge={item.badge}
                  onClick={() => setActiveTab(item.id)} />
              ))}
            </nav>

            <button onClick={handleLogout} style={{
              width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "11px 14px",
              border: "none", borderRadius: 12, cursor: "pointer", background: "transparent",
              color: "#DC2626", fontSize: 13.5, fontWeight: 800, fontFamily: "inherit", marginTop: 8,
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#FEF2F2"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              <Icon d={P.logout} size={17} color="#DC2626" /> Logout
            </button>
          </aside>
        )}

        {/* ════ MOBILE TOP BAR ════ */}
        {isMobile && (
          <div style={{
            position: "fixed", top: 0, left: 0, right: 0, zIndex: 400,
            background: GRAD_HERO, color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 16px", boxShadow: "0 6px 20px rgba(11,95,209,.25)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {avatarNode(38, 16)}
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 900, lineHeight: 1.2 }}>{displayName}</div>
                <div style={{ fontSize: 11, opacity: .9, fontWeight: 700 }}>{activeLabel}</div>
              </div>
            </div>
            {wishCount > 0 && (
              <button onClick={() => setActiveTab("wishlist")} aria-label="Wishlist" style={{
                position: "relative", width: 38, height: 38, borderRadius: "50%", border: "none",
                background: "rgba(255,255,255,.2)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer",
              }}>
                <Icon d={P.heart} size={18} color="#fff" />
                <span style={{ position: "absolute", top: -3, right: -3, background: "linear-gradient(135deg,#FF7A2E,#FF4D4D)", color: "#fff", fontSize: 9, fontWeight: 900, borderRadius: 99, padding: "1px 5px", minWidth: 16, textAlign: "center" }}>{wishCount}</span>
              </button>
            )}
          </div>
        )}

        {/* ════ MAIN CONTENT ════ */}
        <main style={{
          flex: 1, padding: isMobile ? "76px 14px 96px" : "28px 28px 40px",
          overflowY: "auto", minWidth: 0,
        }}>

          {/* ════ DASHBOARD TAB ════ */}
          {activeTab === "dashboard" && (
            <>
              <div style={{ marginBottom: 18 }}>
                <h1 style={{ fontSize: isMobile ? 20 : 24, fontWeight: 900, color: BRAND.ink, margin: 0, letterSpacing: -0.4 }}>Dashboard</h1>
                <p style={{ margin: "4px 0 0", fontSize: 13, color: BRAND.muted, fontWeight: 600 }}>Your orders, cart and wishlist at a glance</p>
              </div>

              <div className="ud-stat-grid">
                <StatCard value={loading ? "…" : ongoingCount} label="On going order"   icon={<Icon d={P.box} size={18} color="#F59E0B" />}  color="#F59E0B" />
                <StatCard value={loading ? "…" : cartCount}    label="Products in cart" icon={<Icon d={P.cart} size={18} color={BRAND.green} />} color={BRAND.green} />
                <StatCard value={loading ? "…" : wishCount}    label="In wishlist"      icon={<Icon d={P.heart} size={18} color="#E11D48" />} color="#E11D48" />
                <StatCard value={loading ? "…" : orderCount}   label="Products ordered" icon={<Icon d={P.box} size={18} color={BRAND.blue} />}  color={BRAND.blue} />
              </div>

              <div className="ud-dash-grid">
                {/* My Cart */}
                <Card style={{ overflow: "hidden", animation: "udFadeIn .3s ease" }}>
                  <SectionTitle right={<span style={{ fontSize: 12, color: BRAND.muted, fontWeight: 800 }}>{cartCount} item{cartCount !== 1 ? "s" : ""}</span>}>
                    My Cart
                  </SectionTitle>

                  {loading ? (
                    <div style={{ padding: 16 }}>
                      {[...Array(3)].map((_, i) => (
                        <div key={i} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: `1px solid ${BRAND.line}` }}>
                          <Skeleton w={60} h={60} r={12} />
                          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                            <Skeleton w="60%" h={11} />
                            <Skeleton w="35%" h={10} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : cartItems.length === 0 ? (
                    <div style={{ padding: "48px 16px", textAlign: "center", color: BRAND.soft }}>
                      <div style={{ fontSize: 40, marginBottom: 10 }}>🛒</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: BRAND.ink }}>Your cart is empty</div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>Add fresh products to get started</div>
                    </div>
                  ) : (
                    <div style={{ padding: "0 18px", maxHeight: 420, overflowY: "auto" }}>
                      {storeGroups.map((group, gi) => (
                        <div key={gi}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0 6px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{ width: 9, height: 9, borderRadius: "50%", background: GRAD_GREEN }} />
                              <span style={{ fontSize: 13, fontWeight: 900, color: BRAND.ink }}>{group.name}</span>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                              <StarFill size={11} />
                              <span style={{ fontSize: 11.5, color: BRAND.muted, fontWeight: 800 }}>{group.rating}</span>
                            </div>
                          </div>
                          {group.items.map((item, ii) => (
                            <CartItemRow key={item.id || ii} item={item} onQtyChange={handleQtyChange} onRemove={handleRemoveCart} />
                          ))}
                          <button style={{
                            width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                            padding: "10px 0", background: "none", border: "none", borderBottom: `1px solid ${BRAND.line}`,
                            cursor: "pointer", fontFamily: "inherit",
                          }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, color: BRAND.muted, fontSize: 12, fontWeight: 700 }}>
                              <Icon d={P.voucher} size={15} color={BRAND.blue} /> Apply store voucher
                            </div>
                            <Icon d={P.chevR} size={14} color={BRAND.soft} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {cartItems.length > 0 && (
                    <div style={{
                      padding: "14px 18px", borderTop: `1px solid ${BRAND.line}`, background: "#F8FAFC",
                      display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap",
                    }}>
                      <div>
                        <div style={{ fontSize: 11.5, color: BRAND.muted, fontWeight: 800, textTransform: "uppercase", letterSpacing: .4 }}>Cart amount</div>
                        <div style={{ fontSize: 20, fontWeight: 900, color: BRAND.ink }}>AED {cartTotal.toFixed(2)}</div>
                      </div>
                      <button onClick={() => navigate("/user/checkout")} style={{
                        padding: "12px 22px", background: GRAD_GREEN, color: "#fff", border: "none", borderRadius: 12,
                        fontSize: 13.5, fontWeight: 900, cursor: "pointer", fontFamily: "inherit",
                        boxShadow: "0 8px 18px rgba(63,174,31,.3)",
                      }}>
                        Checkout →
                      </button>
                    </div>
                  )}
                </Card>

                {/* Right column */}
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <Card style={{ padding: "16px 18px", animation: "udFadeIn .3s ease" }}>
                    <h3 style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 900, color: BRAND.ink }}>Default shipping address</h3>
                    {loading
                      ? <Skeleton h={54} r={8} />
                      : defaultAddr
                        ? (
                          <div style={{ fontSize: 12.5, color: "#334155", lineHeight: 1.7 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 2 }}>
                              <span style={{ fontWeight: 900, color: BRAND.ink }}>{defaultAddr.name}</span>
                              <Pill tone="dark">{defaultAddr.type?.toUpperCase() || "HOME"}</Pill>
                            </div>
                            <div style={{ color: BRAND.muted, fontWeight: 700 }}>{defaultAddr.phone}{defaultAddr.altPhone ? `, ${defaultAddr.altPhone}` : ""}</div>
                            <div style={{ color: BRAND.muted }}>
                              {[defaultAddr.house, defaultAddr.road, defaultAddr.landmark, defaultAddr.city].filter(Boolean).join(", ")}
                            </div>
                          </div>
                        )
                        : (
                          <div style={{ fontSize: 12.5, color: BRAND.soft }}>
                            No default address.{" "}
                            <button onClick={() => setActiveTab("address")} style={{ background: "none", border: "none", color: BRAND.greenDark, fontWeight: 900, cursor: "pointer", fontSize: 12.5, padding: 0, fontFamily: "inherit" }}>
                              Add one →
                            </button>
                          </div>
                        )
                    }
                  </Card>

                  <Card style={{ padding: "16px 18px", animation: "udFadeIn .4s ease" }}>
                    <h3 style={{ margin: "0 0 10px", fontSize: 14, fontWeight: 900, color: BRAND.ink }}>Recently viewed</h3>
                    {loading ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                        {[...Array(3)].map((_, i) => (
                          <div key={i} style={{ display: "flex", gap: 12 }}>
                            <Skeleton w={54} h={54} r={12} />
                            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                              <Skeleton w="70%" h={10} />
                              <Skeleton w="40%" h={10} />
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : recentViewed.length === 0
                      ? <div style={{ fontSize: 12.5, color: BRAND.soft, textAlign: "center", padding: "16px 0" }}>No recently viewed products.</div>
                      : <div style={{ maxHeight: 320, overflowY: "auto" }}>{recentViewed.map((p, i) => <RecentCard key={p.id || i} product={p} />)}</div>
                    }
                  </Card>
                </div>
              </div>
            </>
          )}

          {/* ════ WISHLIST TAB ════ */}
          {activeTab === "wishlist" && (
            <div style={{ animation: "udFadeUp .3s ease" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
                <h1 style={{ fontSize: isMobile ? 20 : 24, fontWeight: 900, color: BRAND.ink, margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                  <Icon d={P.heart} size={22} fill="#E11D48" color="#E11D48" />
                  Wishlist
                  {!loading && <span style={{ fontSize: 13, fontWeight: 900, color: BRAND.greenDark, background: "#F0FAE8", border: "1px solid #D3EFB8", padding: "2px 10px", borderRadius: 999 }}>{wishCount}</span>}
                </h1>
                {wishCount > 0 && (
                  <button onClick={() => navigate("/user/product")} style={{
                    display: "flex", alignItems: "center", gap: 7, background: "#fff", border: `1.5px solid ${BRAND.green}`,
                    color: BRAND.greenDark, borderRadius: 12, padding: "8px 14px", fontSize: 12.5, fontWeight: 900, cursor: "pointer", fontFamily: "inherit",
                  }}>
                    Continue shopping <Icon d={P.arrowR} size={14} color={BRAND.greenDark} />
                  </button>
                )}
              </div>

              {loading && <WishlistSkeleton />}

              {!loading && wishCount === 0 && (
                <Card style={{ padding: "56px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
                  <div style={{ width: 84, height: 84, borderRadius: "50%", background: "#FFF1F2", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon d={P.heart} size={36} fill="#E11D48" color="#E11D48" />
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: BRAND.ink, margin: 0 }}>Your wishlist is empty</h3>
                  <p style={{ fontSize: 13, color: BRAND.muted, margin: 0, maxWidth: 300, fontWeight: 600 }}>Save products you love and add them to your cart when you're ready.</p>
                  <button onClick={() => navigate("/user/product")} style={{
                    marginTop: 6, display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", background: GRAD_GREEN,
                    color: "#fff", border: "none", borderRadius: 12, fontSize: 13.5, fontWeight: 900, cursor: "pointer", fontFamily: "inherit",
                    boxShadow: "0 8px 18px rgba(63,174,31,.3)",
                  }}>
                    Browse products <Icon d={P.arrowR} size={15} color="#fff" />
                  </button>
                </Card>
              )}

              {!loading && wishCount > 0 && (
                <div className="ud-wishlist-grid">
                  {wishProducts.map(prod => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      onUnwish={(id) => setWishlistData(prev => ({ ...prev, products: (prev.products || []).filter(p => p.id !== id) }))}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════ MANAGE ADDRESS TAB ════ */}
          {activeTab === "address" && (
            <div style={{ animation: "udFadeUp .3s ease" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 10, flexWrap: "wrap" }}>
                <h1 style={{ fontSize: isMobile ? 20 : 24, fontWeight: 900, color: BRAND.ink, margin: 0 }}>Manage address</h1>
                {!addrLoading && addresses.length > 0 && (
                  <button onClick={() => { setEditingAddr(null); setShowAddrModal(true); }} style={{
                    display: "flex", alignItems: "center", gap: 8, padding: "11px 20px", background: GRAD_GREEN, color: "#fff",
                    border: "none", borderRadius: 13, fontSize: 13.5, fontWeight: 900, cursor: "pointer", fontFamily: "inherit",
                    boxShadow: "0 8px 20px rgba(63,174,31,.3)",
                  }}>
                    <span style={{ fontSize: 17, lineHeight: 1 }}>+</span> New address
                  </button>
                )}
              </div>

              {addrLoading && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {[1, 2].map(i => (
                    <Card key={i} style={{ padding: 16, display: "flex", gap: 14 }}>
                      <Skeleton w={46} h={46} r={14} />
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
                        <Skeleton w="30%" h={13} />
                        <Skeleton w="20%" h={10} />
                        <Skeleton w="70%" h={10} />
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {!addrLoading && addresses.length === 0 && (
                <Card style={{ padding: "56px 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
                  <div style={{ width: 84, height: 84, borderRadius: "50%", background: "#F0FAE8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Icon d={P.pin} size={36} color={BRAND.green} />
                  </div>
                  <h3 style={{ fontSize: 18, fontWeight: 900, color: BRAND.ink, margin: 0 }}>No addresses saved</h3>
                  <p style={{ fontSize: 13, color: BRAND.muted, margin: 0, maxWidth: 300, fontWeight: 600 }}>Add a delivery address to speed up checkout.</p>
                  <button onClick={() => { setEditingAddr(null); setShowAddrModal(true); }} style={{
                    marginTop: 6, display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", background: GRAD_GREEN,
                    color: "#fff", border: "none", borderRadius: 12, fontSize: 13.5, fontWeight: 900, cursor: "pointer", fontFamily: "inherit",
                    boxShadow: "0 8px 18px rgba(63,174,31,.3)",
                  }}>
                    <span style={{ fontSize: 17, lineHeight: 1 }}>+</span> Add address
                  </button>
                </Card>
              )}

              {!addrLoading && addresses.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {addresses.map(addr => (
                    <AddressCard key={addr.id} addr={addr}
                      onEdit={handleEditAddress}
                      onDelete={handleDeleteAddress}
                      onSetDefault={handleSetDefault}
                      deletingId={deletingAddrId}
                      settingDefaultId={settingDefaultId} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════ CHANGE PASSWORD TAB ════ */}
          {activeTab === "password" && <ChangePasswordTab onToast={setToast} />}

          {/* ════ SUPPORT TICKET TAB ════ */}
          {activeTab === "support" && <UserSupportTicket />}

          {/* ════ USER PROFILE TAB ════ */}
          {activeTab === "profile" && <UserProfile />}

          {/* ════ ORDER HISTORY TAB ════ */}
          {activeTab === "orders" && <OrderHistoryTab />}
        </main>
      </div>

      {/* ════ MOBILE BOTTOM NAV ════ */}
      {isMobile && (
        <BottomNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          wishCount={wishCount}
          onMenuOpen={() => setMobileDrawerOpen(true)}
        />
      )}

      {/* ════ MOBILE DRAWER ════ */}
      {isMobile && (
        <MobileDrawer
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          profile={profile}
          onLogout={handleLogout}
        />
      )}

      {/* ════ ADDRESS FORM MODAL ════ */}
      {showAddrModal && (
        <AddressFormModal
          initial={editingAddr ? { ...editingAddr, _showAlt: !!editingAddr.altPhone, _showLandmark: !!editingAddr.landmark } : undefined}
          onSave={handleSaveAddress}
          onClose={() => { setShowAddrModal(false); setEditingAddr(null); }}
          saving={savingAddr}
        />
      )}

      {/* ════ TOAST ════ */}
      {toast && <Toast message={toast.message} type={toast.type} onDone={() => setToast(null)} />}
    </>
  );
}