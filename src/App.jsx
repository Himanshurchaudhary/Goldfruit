import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import ScrollToTop from './Components/ScrollToTop'; // adjust path as needed


// Admin Pages & Components
import LoginPage from './Admin/Pages/Login';
import AdminLayout from './Components/AdminLayout';
import CategoriesPage from './User/Pages/CategoriesPage';
import SubCategoriesPage from "./User/Pages/SubCategoriesPage";
import OrderSuccessPage from "./User/Pages/OrderSuccessPage";


// User Pages & Components
import UserLoginPage from './User/Pages/UserLogin';
import UserLayout from './User/UserLayout';
import HomePage from './User/Pages/HomePage';

// User Shell — visible on all user-side pages
import UserNavbar from './User/Components/Usernavbar';
import UserFooter from './User/Components/Userfooter';
import ResetPassword from './User/Pages/ResetPassword';
import ForgotPassword from './User/Pages/ForgotPassword';


// Driver
import DeliveryAgentApp from './Driver/Deliveryagentapp';


///////////////////////////

import ProductsPage from './User/Pages/Productspage';
import BlogPage from './User/Pages/Blogpage';
import ProductDetails from './User/Pages/Productdetails';
import ContactPage from './User/Pages/Contactpage';
import AboutUs from './User/Pages/Aboutus';
import TermsAndConditions from './User/Pages/Termsandconditions';
import PrivacyPolicy from './User/Pages/Privacypolicy';
import DeleteAccount from './User/Pages/Deleteaccount';


//////////////////////////////////////////////////////////////////////////////////

import CartToast from './User/Components/Carttoast'; // adjust path as needed


/////////////////////////////////////////////////////////////////////////////////

// ─────────────────────────────────────────
// Goldfruit brand colors (from the logo)
// ─────────────────────────────────────────
const BRAND_BLUE  = '#0B5FD1';
const BRAND_SKY   = '#12B5FF';
const BRAND_GREEN = '#3FAE1F';
const BRAND_LIME  = '#8FD400';

// ─────────────────────────────────────────
// Full-Page Loader — Goldfruit branding
// Logo mark (public/goldfruit-mark.png) with
// orbiting ring, animated progress bar and
// "Goldfruit" + script tagline.
// ─────────────────────────────────────────
const PageLoader = ({ fading }) => (
  <div style={{
    position: 'fixed',
    inset: 0,
    zIndex: 9999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'radial-gradient(circle at 50% 35%, #ffffff 0%, #f3f8ff 55%, #e9f7e4 100%)',
    opacity: fading ? 0 : 1,
    transition: 'opacity .8s ease',
    fontFamily: "'Nunito', system-ui, sans-serif",
    overflow: 'hidden',
  }}>

    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@600;800;900&family=Dancing+Script:wght@600;700&display=swap');

      @keyframes gfLogoIn {
        0%   { opacity: 0; transform: scale(.55) rotate(-14deg); }
        70%  { opacity: 1; transform: scale(1.05) rotate(2deg); }
        100% { opacity: 1; transform: scale(1) rotate(0deg); }
      }
      @keyframes gfFloat {
        0%,100% { transform: translateY(0); }
        50%     { transform: translateY(-6px); }
      }
      @keyframes gfOrbit {
        to { transform: rotate(360deg); }
      }
      @keyframes gfPulse {
        0%,100% { box-shadow: 0 0 0 0 rgba(18,181,255,.35); }
        70%     { box-shadow: 0 0 0 28px rgba(18,181,255,0); }
      }
      @keyframes gfUp {
        from { opacity: 0; transform: translateY(12px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes gfBar {
        0%   { transform: translateX(-100%); }
        100% { transform: translateX(260%); }
      }
      @keyframes gfDot {
        0%,80%,100% { transform: scale(.6); opacity: .35; }
        40%         { transform: scale(1);  opacity: 1; }
      }
    `}</style>

    {/* Soft background blobs */}
    <div style={{
      position: 'absolute', width: 380, height: 380, borderRadius: '50%',
      top: -120, right: -120, background: `radial-gradient(circle, ${BRAND_SKY}22, transparent 70%)`,
      pointerEvents: 'none',
    }} />
    <div style={{
      position: 'absolute', width: 340, height: 340, borderRadius: '50%',
      bottom: -110, left: -110, background: `radial-gradient(circle, ${BRAND_LIME}26, transparent 70%)`,
      pointerEvents: 'none',
    }} />

    <div style={{
      position: 'relative',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: 32, textAlign: 'center',
    }}>

      {/* Logo mark + orbit ring */}
      <div style={{ position: 'relative', width: 180, height: 180, marginBottom: 18 }}>

        {/* Orbiting dashed ring */}
        <svg width="180" height="180" viewBox="0 0 180 180"
          style={{ position: 'absolute', inset: 0, animation: 'gfOrbit 5s linear infinite' }}>
          <circle cx="90" cy="90" r="86" fill="none"
            stroke={BRAND_SKY} strokeWidth="2" strokeDasharray="8 10" strokeLinecap="round" opacity=".7" />
          <circle cx="90" cy="4" r="5" fill={BRAND_BLUE} />
        </svg>

        {/* Counter-orbit inner ring */}
        <svg width="180" height="180" viewBox="0 0 180 180"
          style={{ position: 'absolute', inset: 0, animation: 'gfOrbit 7s linear infinite reverse' }}>
          <circle cx="90" cy="90" r="74" fill="none"
            stroke={BRAND_LIME} strokeWidth="1.5" strokeDasharray="3 9" strokeLinecap="round" opacity=".8" />
          <circle cx="164" cy="90" r="4" fill={BRAND_GREEN} />
        </svg>

        {/* White disc with logo mark */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 130, height: 130, borderRadius: '50%',
          background: '#ffffff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'gfPulse 2.4s ease-out infinite',
          boxShadow: '0 12px 30px rgba(11,95,209,.12)',
        }}>
          <img
            src="/Logo.png"
            alt="Goldfruit"
            style={{
              width: 96, height: 96, objectFit: 'contain',
              mixBlendMode: 'multiply',
              animation: 'gfLogoIn .9s cubic-bezier(.2,.8,.3,1) both, gfFloat 3.2s ease-in-out 1s infinite',
            }}
          />
        </div>
      </div>

      {/* Brand name */}
      <div style={{ animation: 'gfUp .6s .1s ease both' }}>
        <div style={{
          fontSize: 46, fontWeight: 900, letterSpacing: -1, lineHeight: 1,
          color: BRAND_BLUE,
        }}>
          Goldfruit
        </div>
      </div>

      {/* Script tagline with brand gradient */}
      <div style={{
        animation: 'gfUp .6s .25s ease both',
        fontFamily: "'Dancing Script', cursive",
        fontSize: 26, fontWeight: 700, marginTop: 4,
        background: `linear-gradient(90deg, ${BRAND_GREEN}, ${BRAND_LIME})`,
        WebkitBackgroundClip: 'text', backgroundClip: 'text',
        color: 'transparent',
      }}>
        A fresh way of life
      </div>

      {/* Progress bar */}
      <div style={{ animation: 'gfUp .6s .35s ease both', width: 220, marginTop: 26 }}>
        <div style={{
          position: 'relative', width: '100%', height: 5,
          background: 'rgba(11,95,209,.1)', borderRadius: 99, overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: 0, left: 0, height: '100%', width: '40%',
            background: `linear-gradient(90deg, ${BRAND_BLUE}, ${BRAND_SKY}, ${BRAND_GREEN}, ${BRAND_LIME})`,
            borderRadius: 99,
            animation: 'gfBar 1.6s cubic-bezier(.4,0,.2,1) infinite',
          }} />
        </div>
      </div>

      {/* Loading dots */}
      <div style={{ display: 'flex', gap: 7, marginTop: 16, animation: 'gfUp .6s .45s ease both' }}>
        {[0, 0.15, 0.3].map((delay, i) => (
          <span key={i} style={{
            width: 8, height: 8, borderRadius: '50%',
            background: i === 1 ? BRAND_GREEN : BRAND_BLUE,
            animation: `gfDot 1.2s ${delay}s ease-in-out infinite`,
          }} />
        ))}
      </div>

    </div>
  </div>
);


// ─────────────────────────────────────────
// Admin Protected Route — checks adminToken
// If no token → redirect to /admin/login
// ─────────────────────────────────────────
const AdminProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('adminToken');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
};


// ─────────────────────────────────────────
// User Protected Route — checks userToken
// If no token → redirect to /user/login
// ─────────────────────────────────────────
const UserProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('userToken');
  if (!token) {
    return <Navigate to="/user/login" replace />;
  }
  return children;
};


// ─────────────────────────────────────────
// Layout wrapper — shows navbar & footer
// only on non-admin and non-driver routes
// ─────────────────────────────────────────
const AppLayout = ({ children }) => {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const isDriverRoute = pathname.startsWith('/driver');


  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      {!isAdminRoute && !isDriverRoute && <UserNavbar />}
      <main className="flex-1">{children}</main>
      {!isAdminRoute && !isDriverRoute && <UserFooter />}
    </div>
  );
};


function App() {
  const [appReady, setAppReady] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Simulates waiting for fonts, tokens, configs, etc.
    // Replace this with real async calls if needed
    let unmountTimer;
    const timer = setTimeout(() => {
      setFadeOut(true); // trigger fade animation
      // Unmount the loader after the fade finishes (matches the 0.8s CSS transition)
      unmountTimer = setTimeout(() => setAppReady(true), 800);
    }, 1500); // short intentional delay so the loader doesn't just flash on fast loads

    return () => {
      clearTimeout(timer);
      clearTimeout(unmountTimer);
    };
  }, []);

  // Show loader until the app is ready
  if (!appReady) return <PageLoader fading={fadeOut} />;

  return (
    <AppLayout>
      <CartToast />
      <Routes>

        {/* 1. Default Route → Home page */}
        <Route path="/" element={<HomePage />} />

        {/* ──────────────────────────────── */}
        {/*         ADMIN ROUTES             */}
        {/* ──────────────────────────────── */}

        {/* 2. Public Route — Admin Login */}
        <Route path="/admin/login" element={<LoginPage />} />

        {/* 3. Protected Admin Routes
            - Any path under /admin/* is protected
            - No token → goes back to /admin/login automatically */}
        <Route
          path="/admin/*"
          element={
            <AdminProtectedRoute>
              <AdminLayout />
            </AdminProtectedRoute>
          }
        />

        {/* ──────────────────────────────── */}
        {/*         USER ROUTES              */}
        {/* ──────────────────────────────── */}

        {/* 4. Public Routes — no token required */}
        <Route path="/user/login" element={<UserLoginPage />} />
        <Route path="/user/product" element={<ProductsPage />} />
        <Route path="/user/blog" element={<BlogPage />} />
        <Route path="/products/:slug" element={<ProductDetails />} />
        <Route path="/user/contect" element={<ContactPage />} />
        <Route path="/user/about" element={<AboutUs />} />
        <Route path="/user/termcondition" element={<TermsAndConditions />} />
        <Route path="/user/privacy" element={<PrivacyPolicy />} />
        <Route path="/user/deleteaccount" element={<DeleteAccount />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/user/categories/:categoryId" element={<SubCategoriesPage />} />
        <Route path="/user/categories" element={<CategoriesPage />} />
        <Route path="/order-success" element={<OrderSuccessPage />} />


        {/* /////////////////// driver /////////////////////////////////// */}

        <Route path="/driver/*" element={<DeliveryAgentApp />} />

        {/* /////////////////// driver /////////////////////////////////// */}


        {/* 5. Protected User Routes
            - Any path under /user/* is protected
            - No token → goes back to /user/login automatically */}
        <Route
          path="/user/*"
          element={
            <UserProtectedRoute>
              <UserLayout />
            </UserProtectedRoute>
          }
        />

        {/* 6. 404 Fallback */}
        <Route
          path="*"
          element={
            <div className="flex items-center justify-center h-screen font-bold text-2xl text-slate-400">
              404 - Page Not Found
            </div>
          }
        />

      </Routes>
    </AppLayout>
  );
}

export default App;