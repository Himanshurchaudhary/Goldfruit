import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Eye, EyeOff, ChevronDown, Mail, Lock, User, Globe, ArrowLeft, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL;

const DEFAULT_COUNTRY = 'UAE';
const COUNTRY_FLAGS = { UAE: '🇦🇪' };
const COUNTRY_DIAL_CODES = { UAE: '+971' };

const COUNTRIES = ['UAE'];

// UAE mobile: 05X XXX XXXX (10 digits, leading 0 ke saath)
// Backend normalize karke 971XXXXXXXXX bana deta hai
function formatPhone(value) {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length > 6) return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  if (digits.length > 3) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return digits;
}

// ── Goldfruit brand: green #3FAE1F → lime #8FD400, blue #0B5FD1 → sky #12B5FF ──
const BRAND = {
  green: '#3FAE1F',
  greenDark: '#2B8A12',
  lime: '#8FD400',
  blue: '#0B5FD1',
  sky: '#12B5FF',
};

const GRAD_GREEN = `linear-gradient(135deg, ${BRAND.green}, ${BRAND.lime})`;
const GRAD_HERO  = `linear-gradient(120deg, ${BRAND.blue} 0%, ${BRAND.sky} 40%, ${BRAND.green} 78%, ${BRAND.lime} 100%)`;

const inputCls =
  'w-full bg-slate-50 border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-800 placeholder-slate-400 ' +
  'focus:outline-none focus:bg-white focus:ring-4 focus:ring-green-100 focus:border-green-500 transition';

const labelCls = 'block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1.5';

const primaryBtnCls =
  'w-full text-white font-extrabold py-3.5 rounded-xl text-sm tracking-wide shadow-lg shadow-green-500/25 ' +
  'hover:brightness-105 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition flex items-center justify-center gap-2';

const Spinner = () => <Loader2 size={16} className="animate-spin" />;

const ErrorBox = ({ children }) => (
  <div className="mb-4 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
    {children}
  </div>
);

const SuccessBox = ({ children }) => (
  <div className="mb-4 text-sm text-green-700 bg-green-50 border border-green-200 rounded-xl px-3.5 py-2.5">
    {children}
  </div>
);

const Field = ({ label, icon: Icon, children }) => (
  <div className="mb-4">
    <label className={labelCls}>{label}</label>
    <div className="relative">
      {Icon && <Icon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />}
      {children}
    </div>
  </div>
);

const FormHeader = ({ icon: Icon, title, subtitle }) => (
  <div className="mb-6">
    <div
      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-green-500/20"
      style={{ background: GRAD_GREEN }}
    >
      <Icon size={22} className="text-white" />
    </div>
    <h2 className="text-2xl font-black text-slate-900 tracking-tight">{title}</h2>
    <p className="text-slate-500 text-sm mt-1">{subtitle}</p>
  </div>
);

// ── Login Form ────────────────────────────────────────
const LoginForm = ({ onSwitch, onClose, onLoginSuccess }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword]     = useState('');
  const [showPass, setShowPass]     = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  // ── Forgot Password States ──
  const [forgotMode, setForgotMode]       = useState(false);
  const [forgotEmail, setForgotEmail]     = useState('');
  const [forgotMsg, setForgotMsg]         = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!identifier.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/user/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ identifier: identifier.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login failed. Please try again.');
        return;
      }
      localStorage.setItem('userToken', data.token);
      localStorage.setItem('userInfo',  JSON.stringify(data.user));
      onLoginSuccess(data.token, data.user);
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => { if (e.key === 'Enter') handleSubmit(); };

  // ── Forgot Password Handler ──
  const handleForgot = async () => {
    if (!forgotEmail.trim()) return;
    setForgotLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/user/forgot-password`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      setForgotMsg(data.message);
    } catch {
      setForgotMsg('Unable to connect. Please try again.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <>
      {forgotMode ? (
        /* ── Forgot Password UI ── */
        <div>
          <FormHeader icon={Mail} title="Forgot Password?" subtitle="Enter your email and we'll send a reset link." />

          {forgotMsg ? (
            <SuccessBox>{forgotMsg}</SuccessBox>
          ) : (
            <>
              <Field label="Email Address" icon={Mail}>
                <input
                  type="email"
                  value={forgotEmail}
                  onChange={e => setForgotEmail(e.target.value)}
                  placeholder="Enter your registered email"
                  className={inputCls}
                />
              </Field>
              <button onClick={handleForgot} disabled={forgotLoading} className={primaryBtnCls} style={{ background: GRAD_GREEN }}>
                {forgotLoading && <Spinner />}
                {forgotLoading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </>
          )}

          <button
            onClick={() => { setForgotMode(false); setForgotEmail(''); setForgotMsg(''); }}
            className="mt-5 text-sm font-semibold text-slate-500 hover:text-green-600 flex items-center justify-center gap-1.5 w-full transition"
          >
            <ArrowLeft size={14} /> Back to Login
          </button>
        </div>

      ) : (
        /* ── Normal Login UI ── */
        <>
          <FormHeader icon={User} title="Welcome back!" subtitle="Please log in to continue" />

          {error && <ErrorBox>{error}</ErrorBox>}

          <Field label="Email / Phone Number" icon={Mail}>
            <input
              type="text"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="user@example.com or 050 123 4567"
              className={inputCls}
            />
          </Field>

          <div className="mb-2">
            <label className={labelCls}>Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="••••••"
                className={inputCls + ' pr-12'}
              />
              <button
                type="button"
                onClick={() => setShowPass(p => !p)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
              >
                {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
              </button>
            </div>
          </div>

          <div className="flex justify-end mb-6 mt-2">
            <button
              onClick={() => setForgotMode(true)}
              className="text-xs font-bold text-green-700 hover:text-green-600 transition"
            >
              Forgot Password?
            </button>
          </div>

          <button onClick={handleSubmit} disabled={loading} className={primaryBtnCls} style={{ background: GRAD_GREEN }}>
            {loading && <Spinner />}
            {loading ? 'Logging in...' : 'Log in'}
          </button>

          <p className="text-center text-sm text-slate-600 mt-6">
            Don't have an account?{' '}
            <button onClick={onSwitch} className="font-extrabold text-green-600 hover:text-green-700">
              Sign Up
            </button>
          </p>
        </>
      )}
    </>
  );
};


// ── Signup Form ───────────────────────────────────────
const SignupForm = ({ onSwitch, onClose }) => {
  const [fullName, setFullName] = useState('');
  const [country, setCountry]   = useState(DEFAULT_COUNTRY);
  const [phone, setPhone]       = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    if (!fullName.trim() || !country || !phone.trim() || !email.trim() || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/user/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          fullName: fullName.trim(),
          country,
          // Backend phone ko normalize karta hai, yahan sirf digits bhejte hain
          phone:    phone.replace(/\D/g, ''),
          email:    email.trim(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Registration failed. Please try again.');
        return;
      }
      setSuccess('Account created successfully! Please log in.');
      setTimeout(() => onSwitch(), 1500);
    } catch (err) {
      setError('Unable to connect to server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <FormHeader icon={User} title="Create account" subtitle="Join Goldfruit and start shopping fresh" />

      {error && <ErrorBox>{error}</ErrorBox>}
      {success && <SuccessBox>{success}</SuccessBox>}

      <Field label="Full Name" icon={User}>
        <input
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          placeholder="Enter full name"
          className={inputCls}
        />
      </Field>

      <div className="mb-4">
        <label className={labelCls}>Country</label>
        <div className="relative">
          <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <select
            value={country}
            onChange={e => setCountry(e.target.value)}
            className={inputCls + ' appearance-none pr-10 cursor-pointer'}
          >
            {COUNTRIES.map(c => (
              <option key={c} value={c}>{COUNTRY_FLAGS[c]} {c}</option>
            ))}
          </select>
          <ChevronDown size={16} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        </div>
      </div>

      <div className="mb-4">
        <label className={labelCls}>Phone Number</label>
        <div className="flex bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:bg-white focus-within:ring-4 focus-within:ring-green-100 focus-within:border-green-500 transition">
          <span className="flex items-center gap-1.5 px-3.5 text-sm font-extrabold text-slate-700 bg-white border-r border-slate-200">
            <span>{COUNTRY_FLAGS[country]}</span>
            {COUNTRY_DIAL_CODES[country]}
          </span>
          <input
            type="tel"
            value={phone}
            onChange={e => setPhone(formatPhone(e.target.value))}
            placeholder="050 123 4567"
            className="flex-1 min-w-0 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 bg-transparent focus:outline-none"
          />
        </div>
      </div>

      <Field label="Email Address" icon={Mail}>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter email address"
          className={inputCls}
        />
      </Field>

      <div className="mb-4">
        <label className={labelCls}>Create Password</label>
        <div className="relative">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type={showPass ? 'text' : 'password'}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter password"
            className={inputCls + ' pr-12'}
          />
          <button
            type="button"
            onClick={() => setShowPass(p => !p)}
            aria-label={showPass ? 'Hide password' : 'Show password'}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
          >
            {showPass ? <Eye size={18} /> : <EyeOff size={18} />}
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-500 mb-5 leading-relaxed">
        By clicking 'Sign up', you agree to our{' '}
        <a href="#" className="font-bold text-green-600 hover:underline">Terms & Conditions</a>
        {' '}and{' '}
        <a href="#" className="font-bold text-green-600 hover:underline">Privacy Policy</a>
      </p>

      <button onClick={handleSubmit} disabled={loading} className={primaryBtnCls} style={{ background: GRAD_GREEN }}>
        {loading && <Spinner />}
        {loading ? 'Creating account...' : 'Sign up'}
      </button>

      <p className="text-center text-sm text-slate-600 mt-6">
        Already have an account?{' '}
        <button onClick={onSwitch} className="font-extrabold text-green-600 hover:text-green-700">
          Log in
        </button>
      </p>
    </>
  );
};


// ── Main AuthModal ────────────────────────────────────
const AuthModal = ({ mode = 'login', onClose, onLoginSuccess }) => {
  const [currentMode, setCurrentMode] = useState(mode);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  // Escape key se band karne ki suvidha
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm sm:px-4"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white w-full sm:max-w-md relative max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl shadow-slate-900/30">
        {/* Brand header strip */}
        <div className="h-1.5 w-full" style={{ background: GRAD_HERO }} />

        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition z-10"
        >
          <X size={16} />
        </button>

        <div className="px-6 sm:px-8 pt-7 pb-8">
          {currentMode === 'login' ? (
            <LoginForm
              onSwitch={() => setCurrentMode('signup')}
              onClose={onClose}
              onLoginSuccess={onLoginSuccess}
            />
          ) : (
            <SignupForm
              onSwitch={() => setCurrentMode('login')}
              onClose={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );

  // Portal: modal ko document.body me render karta hai, taaki header/parent ke z-index ya overflow se na chhupe
  return createPortal(modal, document.body);
};

export default AuthModal;