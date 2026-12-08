import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import FlashSalePage from "./FlashSalePage";
import { openLoginModal } from "../utils/authEvents";
import { addToCart, toggleWishlist, fetchWishlist } from "../utils/cartWishlist";

// ─── Config ───────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL;
const BRAND_NAME = "Goldfruit";
const TAGLINE = "A fresh way of life";
const LOGO_SRC = "/goldfruit-logo.jpg"; // put the logo file inside your /public folder
const CURRENCY = "AED";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isLoggedIn = () => !!localStorage.getItem("userToken");

const scrollToSection = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

const categoryIdOf = (product) => {
  if (!product.category) return "";
  return typeof product.category === "object" ? product.category.id || "" : product.category;
};

const categoryNameOf = (product) =>
  typeof product.category === "object"
    ? product.category?.name || ""
    : product.category || "";

const formatEnd = (sale) => {
  if (!sale?.endDate) return "";
  const date = new Date(sale.endDate).toLocaleDateString();
  return `Ends ${date}${sale.endTime ? ` at ${sale.endTime}` : ""}`;
};

// ─── Responsive hook ──────────────────────────────────────────────────────────
const useResponsive = () => {
  const [width, setWidth] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return { isMobile: width < 640 };
};

// ─── Icons (stroke icons, Feather-style) ──────────────────────────────────────
const ICON_PATHS = {
  heart:
    "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  cart:
    "M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM20 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  star:
    "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  chevronLeft: "M15 18l-6-6 6-6",
  chevronRight: "M9 18l6-6-6-6",
  check: "M20 6L9 17l-5-5",
  arrowRight: "M5 12h14M12 5l7 7-7 7",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  users:
    "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  message:
    "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  leaf:
    "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10zM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
  truck:
    "M1 3h15v13H1zM16 8h4l3 3v5h-7V8zM5.5 16a2.5 2.5 0 1 0 0 .01M18.5 16a2.5 2.5 0 1 0 0 .01",
  tag: "M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z",
};

const Icon = ({ name, size = 18, stroke = "currentColor", fill = "none", strokeWidth = 2 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={ICON_PATHS[name]} />
  </svg>
);

// ─── Static content ───────────────────────────────────────────────────────────
const FALLBACK_PROMOS = [
  {
    tag: "Farm fresh",
    title: "Fresh fruit picks",
    sub: "Picked at their best, every day",
    badge: "Up to 20% off",
    emoji: "🍎",
    background: "linear-gradient(135deg, #3f7a1c, #7ab52f)",
  },
  {
    tag: "Weekly savings",
    title: "Daily essentials",
    sub: "Great prices on everyday staples",
    badge: "Save 50%",
    emoji: "🥛",
    background: "linear-gradient(135deg, #1f6fa8, #2e9bd6)",
  },
  {
    tag: "New arrivals",
    title: "Fresh vegetables",
    sub: "Crisp, colorful and ready to cook",
    badge: "Shop now",
    emoji: "🥦",
    background: "linear-gradient(135deg, #f5b82e, #ffd966)",
    light: true,
  },
];

const TRUST_ITEMS = [
  { icon: "lock", stat: "48+", label: "Secure payment gateways" },
  { icon: "users", stat: "200+", label: "Verified & trusted vendors" },
  { icon: "star", stat: "90%", label: "Positive customer feedback" },
  { icon: "message", stat: "48+", label: "Online customer support" },
];

const VALUE_ITEMS = [
  {
    icon: "leaf",
    title: "100% freshness",
    text: "Our promise: every item you order arrives fresh and ready to use.",
  },
  {
    icon: "truck",
    title: "Fast delivery",
    text: "Quick, reliable delivery straight to your door.",
  },
  {
    icon: "tag",
    title: "Best prices",
    text: "Competitive everyday prices, plus regular flash sales on your favorite items.",
  },
];

// ─── Global styles (every class is prefixed with gf-) ─────────────────────────
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@600;700&family=Nunito:wght@400;600;700;800;900&family=Poppins:wght@600;700;800&display=swap');

.gf-root, .gf-toast-stack {
  --gf-green: #7ab52f;
  --gf-green-deep: #3f7a1c;
  --gf-green-soft: #eef7e1;
  --gf-blue: #2e9bd6;
  --gf-blue-deep: #1f6fa8;
  --gf-blue-soft: #e6f4fb;
  --gf-gold: #f5b82e;
  --gf-ink: #1d2a1a;
  --gf-muted: #66735f;
  --gf-line: #e3ebdc;
  --gf-bg: #f7faf3;
}

.gf-root {
  font-family: 'Nunito', system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: var(--gf-ink);
  background: var(--gf-bg);
  padding-bottom: 8px;
}
.gf-root *, .gf-root *::before, .gf-root *::after { box-sizing: border-box; }
.gf-root img { max-width: 100%; display: block; }
.gf-root button { font-family: inherit; }
.gf-root h1, .gf-root h2, .gf-root h3 { font-family: 'Poppins', sans-serif; margin: 0; }

.gf-container { max-width: 1280px; margin: 0 auto; padding: 0 24px; }
.gf-section { margin-bottom: 56px; }
.gf-section-head {
  display: flex; align-items: flex-end; justify-content: space-between;
  gap: 16px; margin-bottom: 20px; flex-wrap: wrap;
}
.gf-eyebrow {
  display: block; font-size: 12px; font-weight: 800; letter-spacing: 2px;
  text-transform: uppercase; color: var(--gf-green-deep); margin-bottom: 6px;
}
.gf-title { font-size: 26px; font-weight: 800; color: var(--gf-ink); line-height: 1.2; }
.gf-link {
  background: none; border: none; padding: 0; cursor: pointer;
  color: var(--gf-blue-deep); font-weight: 800; font-size: 14px;
}
.gf-link:hover { text-decoration: underline; }

.gf-alert {
  background: #fff6e0; border: 1px solid #f5d27a; color: #7a5200;
  border-radius: 14px; padding: 12px 16px; margin-bottom: 16px;
  font-weight: 700; font-size: 14px;
}

/* Buttons */
.gf-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 46px; padding: 0 24px; border-radius: 999px; border: none;
  font-weight: 800; font-size: 14px; cursor: pointer; white-space: nowrap;
  transition: transform .2s ease, box-shadow .2s ease, background .2s ease, color .2s ease;
}
.gf-btn svg { flex-shrink: 0; }
.gf-btn:hover { transform: translateY(-2px); }
.gf-btn-light { background: #fff; color: var(--gf-green-deep); box-shadow: 0 8px 20px rgba(0,0,0,.12); }
.gf-btn-outline { background: transparent; color: #fff; border: 2px solid rgba(255,255,255,.7); }
.gf-btn-gold { background: var(--gf-gold); color: var(--gf-ink); box-shadow: 0 8px 20px rgba(245,184,46,.35); }
.gf-btn-ghost { background: #fff; color: var(--gf-green-deep); border: 2px solid var(--gf-green); }
.gf-btn-ghost:hover { background: var(--gf-green); color: #fff; }

/* Hero */
.gf-hero { display: grid; grid-template-columns: minmax(280px, 1fr) minmax(0, 2fr); gap: 16px; }
.gf-intro {
  position: relative; overflow: hidden; border-radius: 24px; padding: 32px; min-height: 380px;
  display: flex; flex-direction: column; justify-content: space-between; color: #fff;
  background: linear-gradient(160deg, var(--gf-green-deep) 0%, var(--gf-green) 55%, var(--gf-blue) 130%);
}
.gf-intro::after {
  content: ""; position: absolute; width: 260px; height: 260px; border-radius: 50%;
  background: rgba(255,255,255,.12); right: -90px; bottom: -90px;
}
.gf-intro-logo {
  position: relative; z-index: 1; width: fit-content; background: #fff;
  border-radius: 18px; padding: 8px 14px; box-shadow: 0 8px 20px rgba(0,0,0,.12);
}
.gf-intro-logo img { height: 64px; width: auto; }
.gf-intro-body { position: relative; z-index: 1; }
.gf-intro h1 { font-size: 32px; line-height: 1.15; font-weight: 800; color: #fff; margin-bottom: 12px; }
.gf-intro p { font-size: 15px; line-height: 1.5; color: rgba(255,255,255,.92); margin: 0 0 22px; }
.gf-intro-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.gf-intro .gf-btn-light { color: var(--gf-green-deep); }

.gf-slider {
  position: relative; height: 380px; border-radius: 24px; overflow: hidden;
  background: #dfe9d6; box-shadow: 0 10px 30px rgba(29,42,26,.12);
}
.gf-slide {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: 0; transition: opacity .6s ease;
}
.gf-slide.is-active { opacity: 1; }
.gf-slider-shade {
  position: absolute; inset: 0; pointer-events: none;
  background: linear-gradient(to right, rgba(0,0,0,.18), transparent 50%);
}
.gf-slider-arrow {
  position: absolute; top: 50%; transform: translateY(-50%); z-index: 2;
  width: 42px; height: 42px; border-radius: 50%; border: none; cursor: pointer;
  background: rgba(255,255,255,.92); color: var(--gf-green-deep);
  display: grid; place-items: center; box-shadow: 0 6px 16px rgba(0,0,0,.15);
  transition: transform .2s ease;
}
.gf-slider-arrow:hover { transform: translateY(-50%) scale(1.08); }
.gf-slider-prev { left: 14px; }
.gf-slider-next { right: 14px; }
.gf-slider-dots { position: absolute; left: 24px; bottom: 18px; z-index: 2; display: flex; gap: 6px; }
.gf-slider-fallback {
  display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--gf-blue-deep), var(--gf-blue) 50%, var(--gf-green));
  color: #fff; font-family: 'Poppins', sans-serif; font-size: 28px; font-weight: 800;
}

.gf-dot {
  height: 8px; width: 8px; border-radius: 999px; border: none; padding: 0; cursor: pointer;
  background: rgba(255,255,255,.55); transition: width .3s ease, background .3s ease;
}
.gf-dot.is-active { width: 24px; background: #fff; }
.gf-dot-dark { background: #d5ddcc; }
.gf-dot-dark.is-active { background: var(--gf-green); }

/* Promo tiles */
.gf-promo-row { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
.gf-promo {
  position: relative; overflow: hidden; height: 150px; border-radius: 20px; padding: 18px 20px;
  color: #fff; box-shadow: 0 8px 22px rgba(29,42,26,.10);
  transition: transform .25s ease, box-shadow .25s ease;
}
.gf-promo:hover { transform: translateY(-4px); box-shadow: 0 16px 30px rgba(29,42,26,.18); }
.gf-promo.is-light { color: var(--gf-ink); }
.gf-promo.is-light .gf-promo-badge { background: #fff; }
.gf-promo-content { position: relative; z-index: 1; height: 100%; display: flex; flex-direction: column; justify-content: space-between; }
.gf-promo-image .gf-promo-content { justify-content: flex-end; }
.gf-promo-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.gf-promo-shade { position: absolute; inset: 0; background: linear-gradient(to top, rgba(0,0,0,.6), rgba(0,0,0,.05) 70%); }
.gf-promo-emoji { position: absolute; right: 14px; top: 10px; font-size: 58px; opacity: .22; }
.gf-promo-tag { font-size: 11px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; opacity: .9; }
.gf-promo-title { display: block; font-family: 'Poppins', sans-serif; font-size: 19px; font-weight: 800; line-height: 1.15; }
.gf-promo-sub { display: block; font-size: 13px; opacity: .92; margin-top: 4px; }
.gf-promo-badge {
  align-self: flex-start; background: var(--gf-gold); color: var(--gf-ink);
  font-size: 12px; font-weight: 900; padding: 5px 11px; border-radius: 999px;
}

/* Trust bar */
.gf-trust {
  display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; margin-top: 20px;
  background: #fff; border: 1px solid var(--gf-line); border-radius: 20px; padding: 18px 22px;
}
.gf-trust-item { display: flex; align-items: center; gap: 12px; min-width: 0; }
.gf-trust-icon {
  width: 46px; height: 46px; border-radius: 14px; flex-shrink: 0;
  background: var(--gf-green-soft); color: var(--gf-green-deep); display: grid; place-items: center;
}
.gf-trust-item:nth-child(even) .gf-trust-icon { background: var(--gf-blue-soft); color: var(--gf-blue-deep); }
.gf-trust-stat { font-family: 'Poppins', sans-serif; font-weight: 800; font-size: 18px; line-height: 1.1; color: var(--gf-ink); }
.gf-trust-label { font-size: 12.5px; color: var(--gf-muted); line-height: 1.3; }

/* Category rail */
.gf-rail-wrap { position: relative; }
.gf-rail {
  display: flex; gap: 22px; overflow-x: auto; scroll-snap-type: x mandatory;
  scroll-behavior: smooth; padding: 6px 4px 12px; scrollbar-width: none;
}
.gf-rail::-webkit-scrollbar { display: none; }
.gf-cat {
  flex: 0 0 150px; scroll-snap-align: start; display: flex; flex-direction: column;
  align-items: center; gap: 12px; background: none; border: none; padding: 0;
  cursor: pointer; color: inherit;
}
.gf-cat-circle {
  width: 150px; height: 150px; border-radius: 50%; background: #fff;
  border: 3px solid var(--gf-green-soft); box-shadow: 0 6px 18px rgba(29,42,26,.08);
  display: grid; place-items: center; overflow: hidden; font-size: 44px;
  transition: transform .3s cubic-bezier(.34,1.56,.64,1), border-color .3s ease, box-shadow .3s ease;
}
.gf-cat-circle img { width: 72%; height: 72%; object-fit: contain; transition: transform .35s ease; }
.gf-cat:hover .gf-cat-circle { transform: translateY(-6px); border-color: var(--gf-green); box-shadow: 0 14px 28px rgba(63,122,28,.18); }
.gf-cat:hover .gf-cat-circle img { transform: scale(1.08); }
.gf-cat-name { font-weight: 800; font-size: 14px; text-align: center; line-height: 1.3; }
.gf-cat:hover .gf-cat-name { color: var(--gf-green-deep); }
.gf-rail-arrow {
  position: absolute; top: 45%; transform: translateY(-50%); z-index: 2;
  width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--gf-line);
  background: #fff; color: var(--gf-green-deep); display: grid; place-items: center;
  cursor: pointer; box-shadow: 0 6px 16px rgba(29,42,26,.12); transition: background .2s, color .2s;
}
.gf-rail-arrow:hover { background: var(--gf-green); color: #fff; border-color: var(--gf-green); }
.gf-rail-prev { left: -14px; }
.gf-rail-next { right: -14px; }
.gf-skel-circle { width: 150px; height: 150px; border-radius: 50%; flex-shrink: 0; }
.gf-skel-line { width: 90px; height: 12px; border-radius: 6px; }

/* Tabs */
.gf-tabs { display: flex; gap: 8px; overflow-x: auto; padding-bottom: 4px; margin-bottom: 18px; scrollbar-width: none; }
.gf-tabs::-webkit-scrollbar { display: none; }
.gf-tab {
  flex-shrink: 0; height: 38px; padding: 0 18px; border-radius: 999px;
  border: 1.5px solid var(--gf-line); background: #fff; color: var(--gf-muted);
  font-weight: 800; font-size: 13px; cursor: pointer; transition: all .2s ease;
}
.gf-tab:hover { border-color: var(--gf-green); color: var(--gf-green-deep); }
.gf-tab.is-active {
  background: linear-gradient(135deg, var(--gf-green), var(--gf-green-deep));
  border-color: transparent; color: #fff; box-shadow: 0 6px 16px rgba(63,122,28,.25);
}

/* Popular layout */
.gf-popular { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 18px; align-items: stretch; }
.gf-product-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.gf-empty {
  grid-column: 1 / -1; text-align: center; padding: 48px 16px; color: var(--gf-muted);
  background: #fff; border-radius: 18px; border: 1px dashed var(--gf-line); font-weight: 700;
}
.gf-more { text-align: center; margin-top: 22px; }

/* Product card */
.gf-product {
  position: relative; display: flex; flex-direction: column; overflow: hidden; cursor: pointer;
  background: #fff; border: 1px solid var(--gf-line); border-radius: 18px;
  transition: transform .3s cubic-bezier(.34,1.56,.64,1), box-shadow .3s ease, border-color .3s ease;
}
.gf-product:hover { transform: translateY(-5px); box-shadow: 0 16px 34px rgba(63,122,28,.16); border-color: #cfe5b8; }
.gf-product:focus-visible { outline: 3px solid var(--gf-blue); outline-offset: 2px; }
.gf-product-skeleton { height: 320px; border-radius: 18px; }
.gf-product-media {
  position: relative; height: 190px; overflow: hidden; display: flex; align-items: center; justify-content: center;
  background: radial-gradient(circle at 30% 25%, #ffffff 0%, #eef7e1 75%);
}
.gf-product-media img { width: 74%; height: 74%; object-fit: contain; transition: transform .4s cubic-bezier(.34,1.56,.64,1); }
.gf-product:hover .gf-product-media img { transform: scale(1.07); }
.gf-product-placeholder { font-size: 56px; }
.gf-off-tag {
  position: absolute; top: 12px; left: 12px; z-index: 2; background: var(--gf-blue); color: #fff;
  font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px;
  box-shadow: 0 4px 10px rgba(46,155,214,.35);
}
.gf-wish {
  position: absolute; top: 10px; right: 10px; z-index: 2; width: 34px; height: 34px; border-radius: 50%;
  border: none; background: rgba(255,255,255,.95); display: grid; place-items: center; cursor: pointer;
  box-shadow: 0 4px 12px rgba(0,0,0,.1); transition: transform .2s ease;
}
.gf-wish:hover { transform: scale(1.1); }
.gf-stock { position: absolute; bottom: 10px; left: 10px; z-index: 2; font-size: 11px; font-weight: 800; padding: 4px 10px; border-radius: 999px; }
.gf-stock.is-in { background: var(--gf-green-soft); color: var(--gf-green-deep); }
.gf-stock.is-low { background: #fff4d6; color: #8a5a00; }
.gf-stock.is-out { background: #fde8e6; color: #b42318; }
.gf-product-body { display: flex; flex-direction: column; gap: 6px; padding: 14px; flex: 1; }
.gf-product-cat { font-size: 11px; font-weight: 800; color: var(--gf-blue-deep); letter-spacing: .6px; text-transform: uppercase; }
.gf-product-name {
  font-size: 14px; font-weight: 600; line-height: 1.35; color: var(--gf-ink); min-height: 38px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.gf-rating { display: flex; align-items: center; gap: 2px; }
.gf-rating-count { font-size: 11px; color: var(--gf-muted); margin-left: 4px; }
.gf-price-row { display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; margin-top: auto; padding-top: 4px; }
.gf-price-now { font-family: 'Poppins', sans-serif; font-size: 17px; font-weight: 800; color: var(--gf-green-deep); }
.gf-price-was { font-size: 12px; color: #9aa594; text-decoration: line-through; }
.gf-unit {
  margin-left: auto; font-size: 11px; font-weight: 700; color: var(--gf-muted);
  background: #f3f6ef; padding: 3px 9px; border-radius: 999px; white-space: nowrap;
}
.gf-add {
  margin-top: 8px; height: 40px; width: 100%; border: none; border-radius: 12px; cursor: pointer;
  background: linear-gradient(135deg, var(--gf-green), var(--gf-green-deep)); color: #fff;
  font-weight: 800; font-size: 13px; display: flex; align-items: center; justify-content: center; gap: 6px;
  transition: box-shadow .2s ease, transform .15s ease, background .2s ease;
}
.gf-add:hover:not(:disabled) { box-shadow: 0 8px 18px rgba(63,122,28,.3); }
.gf-add:active:not(:disabled) { transform: scale(.97); }
.gf-add.is-added { background: linear-gradient(135deg, var(--gf-blue), var(--gf-blue-deep)); }
.gf-add:disabled { background: #e6ebe2; color: #8a9585; cursor: not-allowed; }

/* Flash sale */
.gf-flash-card {
  position: relative; overflow: hidden; border-radius: 22px; min-height: 420px; color: #fff; cursor: pointer;
  display: flex; flex-direction: column; justify-content: flex-end; padding: 24px;
  background: linear-gradient(165deg, var(--gf-blue-deep) 0%, var(--gf-blue) 55%, var(--gf-green) 140%);
  box-shadow: 0 12px 30px rgba(31,111,168,.25); transition: transform .3s ease;
}
.gf-flash-card:hover { transform: translateY(-3px); }
.gf-flash-card:focus-visible { outline: 3px solid var(--gf-gold); outline-offset: 3px; }
.gf-flash-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: .55; }
.gf-flash-shade { position: absolute; inset: 0; background: linear-gradient(to bottom, rgba(0,0,0,0) 20%, rgba(10,30,50,.75) 100%); }
.gf-flash-off {
  position: absolute; top: 18px; left: 18px; z-index: 2; width: 76px; height: 76px; border-radius: 50%;
  background: var(--gf-gold); color: var(--gf-ink); display: flex; flex-direction: column;
  align-items: center; justify-content: center; box-shadow: 0 8px 18px rgba(0,0,0,.2);
}
.gf-flash-off strong { font-family: 'Poppins', sans-serif; font-size: 22px; line-height: 1; }
.gf-flash-off span { font-size: 10px; font-weight: 900; letter-spacing: 1px; }
.gf-flash-chip { position: absolute; top: 20px; right: 18px; z-index: 2; }
.gf-flash-body { position: relative; z-index: 2; }
.gf-flash-title { font-family: 'Poppins', sans-serif; font-size: 28px; font-weight: 800; line-height: 1.15; margin-bottom: 6px; }
.gf-flash-title-sm { font-size: 20px; }
.gf-flash-meta { font-size: 12.5px; opacity: .92; margin-bottom: 14px; }
.gf-flash-card .gf-btn { width: 100%; }
.gf-pill-gold {
  background: var(--gf-gold); color: var(--gf-ink); font-size: 12px; font-weight: 900;
  padding: 5px 11px; border-radius: 999px;
}
.gf-pill-glass {
  background: rgba(255,255,255,.18); border: 1px solid rgba(255,255,255,.4); color: #fff;
  font-size: 10px; font-weight: 900; letter-spacing: 1px; padding: 5px 10px; border-radius: 999px;
}
.gf-flash-banner-wrap { margin-bottom: 18px; }
.gf-flash-banner {
  position: relative; height: 150px; border-radius: 20px; overflow: hidden; cursor: pointer; color: #fff;
  background: linear-gradient(120deg, var(--gf-blue-deep), var(--gf-blue) 60%, var(--gf-green));
  box-shadow: 0 10px 24px rgba(31,111,168,.25);
}
.gf-flash-banner-content {
  position: relative; z-index: 2; height: 100%; padding: 16px;
  display: flex; flex-direction: column; justify-content: space-between;
}
.gf-flash-banner-top { display: flex; justify-content: space-between; align-items: center; }
.gf-dots-center { display: flex; justify-content: center; gap: 6px; margin-top: 10px; }

/* Value section */
.gf-values { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.gf-value {
  background: #fff; border: 1px solid var(--gf-line); border-radius: 20px; padding: 24px;
  display: flex; flex-direction: column; gap: 10px;
  transition: transform .25s ease, box-shadow .25s ease;
}
.gf-value:hover { transform: translateY(-4px); box-shadow: 0 14px 28px rgba(29,42,26,.08); }
.gf-value-icon {
  width: 52px; height: 52px; border-radius: 16px; display: grid; place-items: center;
  background: var(--gf-green-soft); color: var(--gf-green-deep);
}
.gf-value:nth-child(2) .gf-value-icon { background: var(--gf-blue-soft); color: var(--gf-blue-deep); }
.gf-value h3 { font-size: 17px; font-weight: 800; }
.gf-value p { margin: 0; font-size: 14px; line-height: 1.55; color: var(--gf-muted); }

/* Brand band */
.gf-band {
  position: relative; overflow: hidden; border-radius: 26px; padding: 36px 40px; color: #fff;
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 20px;
  background: linear-gradient(120deg, var(--gf-green-deep) 0%, var(--gf-green) 52%, var(--gf-blue) 125%);
}
.gf-band::after {
  content: ""; position: absolute; right: -60px; top: -60px; width: 220px; height: 220px;
  border-radius: 50%; background: rgba(255,255,255,.1);
}
.gf-band-text { position: relative; z-index: 1; }
.gf-band-tagline { font-family: 'Caveat', cursive; font-size: 40px; font-weight: 700; line-height: 1; color: #f4ffd9; }
.gf-band h2 { font-size: 26px; font-weight: 800; color: #fff; margin-top: 8px; }
.gf-band p { margin: 6px 0 0; font-size: 15px; color: rgba(255,255,255,.92); }
.gf-band .gf-btn { position: relative; z-index: 1; color: var(--gf-green-deep); }

/* Toasts */
.gf-toast-stack {
  position: fixed; right: 20px; bottom: 24px; z-index: 9999;
  display: flex; flex-direction: column; gap: 10px; pointer-events: none;
  font-family: 'Nunito', system-ui, sans-serif; color: var(--gf-ink);
}
.gf-toast {
  pointer-events: auto; display: flex; align-items: center; gap: 12px;
  min-width: 260px; max-width: 330px; padding: 10px 14px 10px 10px;
  background: #fff; border: 1px solid var(--gf-line); border-left: 4px solid var(--gf-green);
  border-radius: 14px; box-shadow: 0 14px 32px rgba(29,42,26,.16);
  animation: gf-toast-in .3s ease;
}
.gf-toast-error { border-left-color: #d64545; }
.gf-toast-thumb {
  width: 44px; height: 44px; flex-shrink: 0; border-radius: 10px; overflow: hidden;
  background: var(--gf-green-soft); color: var(--gf-green-deep); display: grid; place-items: center; font-weight: 900;
}
.gf-toast-thumb img { width: 100%; height: 100%; object-fit: cover; }
.gf-toast-text { display: flex; flex-direction: column; min-width: 0; }
.gf-toast-text strong { font-size: 13px; font-weight: 800; }
.gf-toast-text span { font-size: 12px; color: var(--gf-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* Responsive: tablet */
@media (max-width: 1023px) {
  .gf-container { padding: 0 20px; }
  .gf-hero { grid-template-columns: 1fr; }
  .gf-intro { min-height: 0; }
  .gf-slider { height: 320px; }
  .gf-trust { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .gf-popular { grid-template-columns: 1fr; }
  .gf-flash-card { min-height: 260px; }
  .gf-product-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .gf-values { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

/* Responsive: mobile */
@media (max-width: 639px) {
  .gf-container { padding: 0 12px; }
  .gf-section { margin-bottom: 40px; }
  .gf-title { font-size: 20px; }
  .gf-intro { padding: 22px; border-radius: 20px; }
  .gf-intro h1 { font-size: 24px; }
  .gf-intro p { font-size: 14px; margin-bottom: 16px; }
  .gf-intro-logo img { height: 48px; }
  .gf-slider { height: 190px; border-radius: 18px; }
  .gf-slider-arrow { display: none; }
  .gf-promo-row { grid-template-columns: 1fr 1fr; gap: 10px; }
  .gf-promo { height: 124px; padding: 14px; border-radius: 16px; }
  .gf-promo-title { font-size: 15px; }
  .gf-promo-row > :nth-child(3) { grid-column: 1 / -1; }
  .gf-trust { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; padding: 14px; }
  .gf-trust-icon { width: 38px; height: 38px; border-radius: 12px; }
  .gf-trust-stat { font-size: 16px; }
  .gf-trust-label { font-size: 11px; }
  .gf-rail-arrow { display: none; }
  .gf-rail { gap: 14px; }
  .gf-cat { flex-basis: 98px; }
  .gf-cat-circle { width: 98px; height: 98px; font-size: 32px; }
  .gf-cat-name { font-size: 12px; }
  .gf-product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .gf-product-media { height: 150px; }
  .gf-product-body { padding: 10px; }
  .gf-product-name { font-size: 13px; }
  .gf-price-now { font-size: 15px; }
  .gf-values { grid-template-columns: 1fr; }
  .gf-band { padding: 26px 22px; }
  .gf-band-tagline { font-size: 30px; }
  .gf-band h2 { font-size: 21px; }
}

/* Keyframes */
@keyframes gf-toast-in {
  from { opacity: 0; transform: translateX(24px); }
  to { opacity: 1; transform: none; }
}
@keyframes gf-shimmer {
  0% { background-position: -400px 0; }
  100% { background-position: 400px 0; }
}

/* Placed last so skeleton backgrounds override base backgrounds */
.gf-shimmer {
  background: linear-gradient(90deg, #eef2ea 25%, #e1e8d8 50%, #eef2ea 75%);
  background-size: 800px 100%;
  animation: gf-shimmer 1.4s infinite linear;
}

@media (prefers-reduced-motion: reduce) {
  .gf-root *, .gf-root *::before, .gf-root *::after,
  .gf-toast, .gf-shimmer {
    animation: none !important;
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
`;

// ─── Toast host (cart + error notifications) ──────────────────────────────────
const ToastHost = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const push = (toast) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      setToasts((prev) => [...prev, { id, ...toast }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    };

    const handleAdded = (e) =>
      push({
        type: "success",
        title: "Added to cart",
        message: e.detail?.name || "Product",
        image: e.detail?.image,
      });

    const handleToast = (e) =>
      push({
        type: e.detail?.type || "error",
        title: e.detail?.title || "Something went wrong",
        message: e.detail?.message || "",
      });

    window.addEventListener("cart:added", handleAdded);
    window.addEventListener("gf:toast", handleToast);
    return () => {
      window.removeEventListener("cart:added", handleAdded);
      window.removeEventListener("gf:toast", handleToast);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div className="gf-toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`gf-toast gf-toast-${t.type}`}>
          <div className="gf-toast-thumb">
            {t.image ? (
              <img src={t.image} alt="" />
            ) : (
              <span aria-hidden="true">{t.type === "success" ? "✓" : "!"}</span>
            )}
          </div>
          <div className="gf-toast-text">
            <strong>{t.title}</strong>
            <span>{t.message}</span>
          </div>
        </div>
      ))}
    </div>
  );
};

// ─── Hero slider (banners from API) ───────────────────────────────────────────
const HeroSlider = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`${API_BASE}/api/banner/list`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data.success) {
          setSlides((data.data || []).filter((b) => b.status === "Active"));
        }
      })
      .catch((err) => console.error("Banner fetch failed:", err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (slides.length < 2 || paused) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % slides.length), 4500);
    return () => clearInterval(timer);
  }, [slides.length, paused, index]);

  if (loading) return <div className="gf-slider gf-shimmer" />;

  if (slides.length === 0) {
    return <div className="gf-slider gf-slider-fallback">Fresh deals, every day</div>;
  }

  const current = index % slides.length;
  const goTo = (i) => setIndex((i + slides.length) % slides.length);

  return (
    <div
      className="gf-slider"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slides.map((slide, i) => (
        <img
          key={slide._id || slide.id || i}
          src={slide.bannerImage}
          alt={slide.title || `Banner ${i + 1}`}
          className={`gf-slide${i === current ? " is-active" : ""}`}
          aria-hidden={i !== current}
        />
      ))}
      <span className="gf-slider-shade" />

      {slides.length > 1 && (
        <>
          <button
            type="button"
            className="gf-slider-arrow gf-slider-prev"
            onClick={() => goTo(current - 1)}
            aria-label="Previous banner"
          >
            <Icon name="chevronLeft" size={18} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            className="gf-slider-arrow gf-slider-next"
            onClick={() => goTo(current + 1)}
            aria-label="Next banner"
          >
            <Icon name="chevronRight" size={18} strokeWidth={2.5} />
          </button>
          <div className="gf-slider-dots">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`gf-dot${i === current ? " is-active" : ""}`}
                onClick={() => setIndex(i)}
                aria-label={`Go to banner ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

// ─── Promo tile (API ad with image, or branded fallback) ──────────────────────
const PromoTile = ({ item, fallback }) => {
  if (item?.image) {
    return (
      <div className="gf-promo gf-promo-image">
        <img className="gf-promo-img" src={item.image} alt={item.title || "Promotion"} loading="lazy" />
        <span className="gf-promo-shade" />
        <div className="gf-promo-content">
          {item.title && <span className="gf-promo-title">{item.title}</span>}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`gf-promo${fallback.light ? " is-light" : ""}`}
      style={{ background: fallback.background }}
    >
      <span className="gf-promo-emoji" aria-hidden="true">{fallback.emoji}</span>
      <div className="gf-promo-content">
        <span className="gf-promo-tag">{fallback.tag}</span>
        <div>
          <span className="gf-promo-title">{fallback.title}</span>
          <span className="gf-promo-sub">{fallback.sub}</span>
        </div>
        <span className="gf-promo-badge">{fallback.badge}</span>
      </div>
    </div>
  );
};

// ─── Hero section (intro panel + slider + promos + trust bar) ─────────────────
const HeroSection = () => {
  const navigate = useNavigate();
  const [ads, setAds] = useState([]);

  useEffect(() => {
    fetch(`${API_BASE}/api/ad/`)
      .then((r) => r.json())
      .then((data) => setAds((data.ads || []).filter((a) => a.isActive)))
      .catch(() => {});
  }, []);

  return (
    <section aria-label="Featured offers">
      <div className="gf-hero">
        <div className="gf-intro">
          <div className="gf-intro-logo">
            <img src={LOGO_SRC} alt={`${BRAND_NAME} logo`} />
          </div>
          <div className="gf-intro-body">
            <h1>Fresh groceries, delivered to your door.</h1>
            <p>Fruits, vegetables, dairy and daily essentials at the best prices.</p>
            <div className="gf-intro-actions">
              <button type="button" className="gf-btn gf-btn-light" onClick={() => navigate("/user/product")}>
                Shop now <Icon name="arrowRight" size={16} strokeWidth={2.5} />
              </button>
              <button
                type="button"
                className="gf-btn gf-btn-outline"
                onClick={() => scrollToSection("feature-categories")}
              >
                Browse categories
              </button>
            </div>
          </div>
        </div>

        <HeroSlider />
      </div>

      <div className="gf-promo-row">
        {[0, 1, 2].map((i) => (
          <PromoTile key={i} item={ads[i]} fallback={FALLBACK_PROMOS[i]} />
        ))}
      </div>

      <div className="gf-trust">
        {TRUST_ITEMS.map((item) => (
          <div key={item.label} className="gf-trust-item">
            <span className="gf-trust-icon">
              <Icon name={item.icon} size={22} />
            </span>
            <div>
              <div className="gf-trust-stat">{item.stat}</div>
              <div className="gf-trust-label">{item.label}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ─── Flash sale (desktop card or mobile banner) ───────────────────────────────
const FlashSale = ({ target, variant, onOpen }) => {
  const [sales, setSales] = useState([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetch(`${API_BASE}/api/flash/all?target=${target}`)
      .then((r) => r.json())
      .then((data) => {
        const all = data.sales || data.flashSales || data.data || [];
        if (variant === "card") {
          const picked = all.find((s) => s.isActive) || all[0];
          setSales(picked ? [picked] : []);
        } else {
          setSales(all.filter((s) => s.isActive));
        }
      })
      .catch(() => {});
  }, [target, variant]);

  useEffect(() => {
    if (sales.length <= 1) return undefined;
    const timer = setInterval(() => setCurrent((c) => (c + 1) % sales.length), 3500);
    return () => clearInterval(timer);
  }, [sales.length]);

  const sale = sales.length ? sales[current % sales.length] : null;
  const endLabel = formatEnd(sale);
  const imageSrc = sale?.thumbnail || sale?.image;

  if (variant === "banner") {
    if (!sale) return null;
    return (
      <div className="gf-flash-banner-wrap">
        <div
          className="gf-flash-banner"
          role="button"
          tabIndex={0}
          onClick={() => onOpen(sale.id ?? null)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onOpen(sale.id ?? null);
          }}
        >
          {imageSrc && <img className="gf-flash-img" src={imageSrc} alt={sale.name || "Flash sale"} />}
          <span className="gf-flash-shade" />
          <div className="gf-flash-banner-content">
            <div className="gf-flash-banner-top">
              {sale.minDiscount ? (
                <span className="gf-pill-gold">{sale.minDiscount}% OFF</span>
              ) : (
                <span />
              )}
              <span className="gf-pill-glass">TAP TO SHOP</span>
            </div>
            <div>
              <div className="gf-flash-title gf-flash-title-sm">⚡ {sale.name}</div>
              {endLabel && <div className="gf-flash-meta">{endLabel}</div>}
            </div>
          </div>
        </div>

        {sales.length > 1 && (
          <div className="gf-dots-center">
            {sales.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`gf-dot gf-dot-dark${i === current ? " is-active" : ""}`}
                onClick={() => setCurrent(i)}
                aria-label={`Show flash sale ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Desktop card variant (always rendered, with a placeholder when there is no sale)
  return (
    <div
      className="gf-flash-card"
      role="button"
      tabIndex={0}
      onClick={() => onOpen(sale?.id ?? null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onOpen(sale?.id ?? null);
      }}
    >
      {imageSrc && <img className="gf-flash-img" src={imageSrc} alt={sale?.name || "Flash sale"} />}
      <span className="gf-flash-shade" />

      {sale?.minDiscount ? (
        <div className="gf-flash-off">
          <strong>{sale.minDiscount}%</strong>
          <span>OFF</span>
        </div>
      ) : null}

      <span className="gf-pill-glass gf-flash-chip">FLASH SALE</span>

      <div className="gf-flash-body">
        <div className="gf-flash-title">⚡ {sale?.name || "Flash deals coming soon"}</div>
        {endLabel && <div className="gf-flash-meta">{endLabel}</div>}
        <button
          type="button"
          className="gf-btn gf-btn-gold"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(sale?.id ?? null);
          }}
        >
          Shop the sale <Icon name="arrowRight" size={16} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

// ─── Category rail (circular cards, horizontal scroll) ────────────────────────
const CategoryRail = ({ categories, loading }) => {
  const navigate = useNavigate();
  const railRef = useRef(null);

  const scrollRail = (direction) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * rail.clientWidth * 0.8, behavior: "smooth" });
  };

  const handleCategoryClick = (cat) => {
    const hasSubCategories = (cat.subCategories || []).some((s) => s.isActive !== false);
    navigate(hasSubCategories ? `/user/categories/${cat.id}` : `/user/product?categories=${cat.id}`);
  };

  return (
    <section id="feature-categories" className="gf-section" style={{ scrollMarginTop: 90 }}>
      <div className="gf-section-head">
        <div>
          <span className="gf-eyebrow">Shop by category</span>
          <h2 className="gf-title">Browse our categories</h2>
        </div>
        <button type="button" className="gf-link" onClick={() => navigate("/user/categories")}>
          View all categories →
        </button>
      </div>

      {loading ? (
        <div className="gf-rail" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="gf-cat">
              <span className="gf-skel-circle gf-shimmer" />
              <span className="gf-skel-line gf-shimmer" />
            </div>
          ))}
        </div>
      ) : (
        <div className="gf-rail-wrap">
          <button
            type="button"
            className="gf-rail-arrow gf-rail-prev"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll categories left"
          >
            <Icon name="chevronLeft" size={18} strokeWidth={2.5} />
          </button>

          <div className="gf-rail" ref={railRef}>
            {categories.map((cat, i) => {
              const image = cat.thumbnail || cat.image;
              return (
                <button
                  key={cat.id || i}
                  type="button"
                  className="gf-cat"
                  onClick={() => handleCategoryClick(cat)}
                >
                  <span className="gf-cat-circle">
                    {image ? (
                      <img
                        src={image}
                        alt={cat.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span aria-hidden="true">🛒</span>
                    )}
                  </span>
                  <span className="gf-cat-name">{cat.name}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="gf-rail-arrow gf-rail-next"
            onClick={() => scrollRail(1)}
            aria-label="Scroll categories right"
          >
            <Icon name="chevronRight" size={18} strokeWidth={2.5} />
          </button>
        </div>
      )}
    </section>
  );
};

// ─── Product card ─────────────────────────────────────────────────────────────
const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const [wished, setWished] = useState(false);
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const name = product.name || product.title || "Product";
  const unit = product.unit || product.weight || "1 KG";
  const image = product.image || product.thumbnail || product.images?.[0];
  const categoryName = categoryNameOf(product);
  const rating = Math.round(product.rating || 4);

  const stock = product.stockQuantity ?? 0;
  const isOutOfStock = stock === 0;
  const isLowStock = stock > 0 && stock <= 10;

  // Price fields kept exactly as the original component mapped them.
  const price = Number(product.oldPrice || product.sellingPrice || 0);
  const oldPrice = Number(product.price || product.buyingPrice || 0);
  const discount = oldPrice && price ? Math.round((1 - price / oldPrice) * 100) : 0;

  useEffect(() => {
    if (!isLoggedIn()) return;
    fetchWishlist()
      .then((data) => {
        const ids = (data.products || []).map((p) => p.id || p);
        setWished(ids.includes(product.id));
      })
      .catch(() => {});
  }, [product.id]);

  const openProduct = () => {
    if (product.slug) navigate(`/products/${product.slug}`);
  };

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) {
      openLoginModal();
      return;
    }
    if (adding) return;

    setAdding(true);
    try {
      await addToCart(product.id);
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1800);
      window.dispatchEvent(new CustomEvent("cart:added", { detail: { name, image } }));
    } catch {
      window.dispatchEvent(
        new CustomEvent("gf:toast", {
          detail: { type: "error", title: "Could not add to cart", message: "Please try again." },
        })
      );
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) {
      openLoginModal();
      return;
    }
    try {
      await toggleWishlist(product.id, wished);
      setWished((w) => !w);
    } catch {
      window.dispatchEvent(
        new CustomEvent("gf:toast", {
          detail: { type: "error", title: "Wishlist unavailable", message: "Please try again." },
        })
      );
    }
  };

  return (
    <div
      className="gf-product"
      role="link"
      tabIndex={0}
      onClick={openProduct}
      onKeyDown={(e) => {
        if (e.key === "Enter") openProduct();
      }}
    >
      <div className="gf-product-media">
        {image ? (
          <img
            src={image}
            alt={name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <span className="gf-product-placeholder" aria-hidden="true">🛒</span>
        )}

        {discount > 0 && <span className="gf-off-tag">{discount}% OFF</span>}

        <button
          type="button"
          className="gf-wish"
          onClick={handleWishlist}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wished}
        >
          <Icon
            name="heart"
            size={16}
            stroke={wished ? "#e74c3c" : "#7a8571"}
            fill={wished ? "#e74c3c" : "none"}
          />
        </button>

        <span
          className={`gf-stock ${isOutOfStock ? "is-out" : isLowStock ? "is-low" : "is-in"}`}
        >
          {isOutOfStock ? "Out of stock" : isLowStock ? `Only ${stock} left` : "In stock"}
        </span>
      </div>

      <div className="gf-product-body">
        {categoryName && <span className="gf-product-cat">{categoryName}</span>}
        <h3 className="gf-product-name">{name}</h3>

        <div className="gf-rating" aria-label={`Rated ${rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Icon
              key={s}
              name="star"
              size={12}
              stroke={s <= rating ? "#f5b82e" : "#d5dccd"}
              fill={s <= rating ? "#f5b82e" : "none"}
            />
          ))}
          {product.reviewCount ? <span className="gf-rating-count">({product.reviewCount})</span> : null}
        </div>

        <div className="gf-price-row">
          <span className="gf-price-now">
            {CURRENCY} {price.toFixed(2)}
          </span>
          {oldPrice > 0 && (
            <span className="gf-price-was">
              {CURRENCY} {oldPrice.toFixed(2)}
            </span>
          )}
          <span className="gf-unit">{unit}</span>
        </div>

        <button
          type="button"
          className={`gf-add${justAdded ? " is-added" : ""}`}
          onClick={handleAddToCart}
          disabled={isOutOfStock || adding}
        >
          {isOutOfStock ? (
            "Out of stock"
          ) : adding ? (
            "Adding…"
          ) : justAdded ? (
            <>
              <Icon name="check" size={15} strokeWidth={3} /> Added
            </>
          ) : (
            <>
              <Icon name="cart" size={15} /> Add to cart
            </>
          )}
        </button>
      </div>
    </div>
  );
};

// ─── Popular products (tabs + flash card + grid) ──────────────────────────────
const PopularProducts = ({ products, categories, loading, isMobile, onFlashSaleClick }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("All");

  const activeCategories = categories.filter((c) => c.isActive);
  const tabs = ["All", ...activeCategories.map((c) => c.name)];

  const getDisplayedProducts = () => {
    if (activeTab === "All") {
      const picked = [];
      activeCategories.forEach((cat) => {
        products
          .filter((p) => categoryIdOf(p) === cat.id)
          .slice(0, 2)
          .forEach((p) => picked.push(p));
      });
      return (picked.length > 0 ? picked : products).slice(0, 8);
    }
    const selected = activeCategories.find((c) => c.name === activeTab);
    if (!selected) return [];
    return products.filter((p) => categoryIdOf(p) === selected.id).slice(0, 8);
  };

  const displayed = getDisplayedProducts();

  return (
    <section id="popular-product" className="gf-section">
      <div className="gf-section-head">
        <div>
          <span className="gf-eyebrow">Our bestsellers</span>
          <h2 className="gf-title">Popular products</h2>
        </div>
        <button type="button" className="gf-link" onClick={() => navigate("/user/product")}>
          View all products →
        </button>
      </div>

      <div className="gf-tabs" role="tablist">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={activeTab === t}
            className={`gf-tab${activeTab === t ? " is-active" : ""}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="gf-product-grid">
          {Array.from({ length: isMobile ? 4 : 5 }).map((_, i) => (
            <div key={i} className="gf-product-skeleton gf-shimmer" />
          ))}
        </div>
      ) : (
        <div className="gf-popular">
          {!isMobile && <FlashSale target="web" variant="card" onOpen={onFlashSaleClick} />}

          <div className="gf-product-grid">
            {displayed.length > 0 ? (
              displayed.map((p, i) => <ProductCard key={p.id || i} product={p} />)
            ) : (
              <div className="gf-empty">No products found.</div>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

// ─── Just for you (grid that grows with "Load more") ──────────────────────────
const JustForYou = ({ products, loading }) => {
  const [visibleCount, setVisibleCount] = useState(12);
  const shown = products.slice(0, visibleCount);

  return (
    <section className="gf-section">
      <div className="gf-section-head">
        <div>
          <span className="gf-eyebrow">Picked for you</span>
          <h2 className="gf-title">Just for you</h2>
        </div>
      </div>

      {loading ? (
        <div className="gf-product-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="gf-product-skeleton gf-shimmer" />
          ))}
        </div>
      ) : (
        <>
          <div className="gf-product-grid">
            {shown.map((p, i) => (
              <ProductCard key={p.id || i} product={p} />
            ))}
          </div>
          {products.length > visibleCount && (
            <div className="gf-more">
              <button
                type="button"
                className="gf-btn gf-btn-ghost"
                onClick={() => setVisibleCount((c) => c + 12)}
              >
                Load more products
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
};

// ─── Value section ────────────────────────────────────────────────────────────
const ValueSection = () => (
  <section className="gf-section">
    <div className="gf-section-head">
      <div>
        <span className="gf-eyebrow">Why Goldfruit</span>
        <h2 className="gf-title">Fresh from start to finish</h2>
      </div>
    </div>
    <div className="gf-values">
      {VALUE_ITEMS.map((item) => (
        <div key={item.title} className="gf-value">
          <span className="gf-value-icon">
            <Icon name={item.icon} size={24} />
          </span>
          <h3>{item.title}</h3>
          <p>{item.text}</p>
        </div>
      ))}
    </div>
  </section>
);

// ─── Brand band (closing call to action) ──────────────────────────────────────
const BrandBand = () => {
  const navigate = useNavigate();
  return (
    <section className="gf-section" style={{ marginBottom: 0 }}>
      <div className="gf-band">
        <div className="gf-band-text">
          <div className="gf-band-tagline">{TAGLINE}</div>
          <h2>Your fresh basket is one tap away.</h2>
          <p>Browse the full range and get your essentials delivered.</p>
        </div>
        <button type="button" className="gf-btn gf-btn-light" onClick={() => navigate("/user/product")}>
          Start shopping <Icon name="arrowRight" size={16} strokeWidth={2.5} />
        </button>
      </div>
    </section>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const navigate = useNavigate();
  const { isMobile } = useResponsive();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [prodLoading, setProdLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(null);
  const [flashSaleId, setFlashSaleId] = useState(null);

  const canonicalUrl = typeof window !== "undefined" ? `${window.location.origin}/` : "/";

  // Scroll to categories when the URL hash points there
  useEffect(() => {
    if (window.location.hash === "#feature-categories") {
      const timer = setTimeout(() => {
        document
          .getElementById("feature-categories")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, []);

  useEffect(() => {
    let cancelled = false;

    fetch(`${API_BASE}/api/Category/all`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setCategories(Array.isArray(data) ? data : data.categories || data.data || []);
        }
      })
      .catch(() => {
        if (!cancelled) setError("We could not load categories right now.");
      })
      .finally(() => {
        if (!cancelled) setCatLoading(false);
      });

    const fetchAllProducts = async () => {
      try {
        let all = [];
        let p = 1;
        let totalPages = 1;
        do {
          const res = await fetch(`${API_BASE}/api/Products/allFree?page=${p}&limit=100`);
          const data = await res.json();
          const batch = Array.isArray(data) ? data : data.products || data.data || [];
          all = [...all, ...batch];
          totalPages = data.totalPages || 1;
          p += 1;
        } while (p <= totalPages);
        if (!cancelled) setProducts(all);
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setProdLoading(false);
      }
    };
    fetchAllProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleFlashSaleClick = (id) => {
    setFlashSaleId(id);
    setPage("flash");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBack = () => {
    setPage(null);
    setFlashSaleId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <ToastHost />

      {page === "flash" && <FlashSalePage flashSaleId={flashSaleId} onBack={handleBack} />}

      {page === null && (
        <div className="gf-root">
          <Helmet>
            <title>Goldfruit — Fresh Groceries Delivered to Your Door</title>
            <meta
              name="description"
              content="Order fresh fruits, vegetables, dairy and daily essentials online at Goldfruit. Fast delivery, best prices and 100% freshness guaranteed."
            />
            <link rel="canonical" href={canonicalUrl} />
          </Helmet>

          <div className="gf-container" style={{ paddingTop: isMobile ? 12 : 20, paddingBottom: 40 }}>
            {error && <div className="gf-alert">{error}</div>}

            <HeroSection />

            {isMobile && (
              <div style={{ marginTop: 28 }}>
                <FlashSale target="mobile" variant="banner" onOpen={handleFlashSaleClick} />
              </div>
            )}

            <div style={{ marginTop: 56 }}>
              <CategoryRail categories={categories} loading={catLoading} />
            </div>

            <PopularProducts
              products={products}
              categories={categories}
              loading={prodLoading}
              isMobile={isMobile}
              onFlashSaleClick={handleFlashSaleClick}
            />

            <JustForYou products={products} loading={prodLoading} />

            <ValueSection />

            <BrandBand />
          </div>
        </div>
      )}
    </>
  );
}