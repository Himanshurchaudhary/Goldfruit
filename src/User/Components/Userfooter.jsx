// src/components/UserFooter.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, ShieldCheck, Truck, Plane, BadgeDollarSign, Headset } from 'lucide-react';

const BRAND_NAME = 'Goldfruit Food Stuff';
const PHONE_DISPLAY = '+971 56 957 5751';
const WHATSAPP_URL = 'https://wa.me/971569575751';
const EMAIL = 'Goldfruitfoodstuff@gmail.com';
const ADDRESS = 'Al Aweer Vegetables & Fruits Market, Dubai, United Arab Emirates';
const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.cloud.Goldfruitfoods';
const FACEBOOK_URL = 'https://www.facebook.com/Goldfruitfoods/';
const INSTAGRAM_URL = 'https://www.instagram.com/Goldfruit_foodstuffs/';
const DEVELOPER_URL = 'https://andscloud.com/';

const featureBadges = [
  { icon: Truck, title: 'Fresh from India', sub: 'Imported fruits & vegetables' },
  { icon: Plane, title: 'Air & Container', sub: 'Fast, reliable shipments' },
  { icon: BadgeDollarSign, title: 'Best Prices', sub: 'Direct from exporters' },
  { icon: ShieldCheck, title: 'Safe Payments', sub: 'Secure & trusted checkout' },
  { icon: Headset, title: 'Always Open', sub: 'Reach us anytime' },
];

const companyLinks = [
  { label: 'About Us', href: '/user/about' },
  { label: 'Privacy Policy', href: '/user/privacy' },
  { label: 'Terms & Conditions', href: '/user/termcondition' },
  { label: 'Contact Us', href: '/user/contect' },
  { label: 'Delete Account', href: '/user/deleteaccount' },
];

const accountLinks = [
  { label: 'Sign In', href: '/user/login' },
  { label: 'My Orders', href: '/user/orders' },
  { label: 'My Wishlist', href: '/user/wishlist' },
  { label: 'Track My Order', href: '/user/track' },
  { label: 'Help & Support', href: '/user/contect' },
];

const corporateLinks = [
  { label: 'Products', href: '/user/product' },
  { label: 'Blogs', href: '/user/blog' },
  { label: 'Become a Supplier', href: '/user/vendor' },
  { label: 'Affiliate Program', href: '/user/affiliate' },
  { label: 'Promotions', href: '/user/promotions' },
];

const PaymentIcons = () => (
  <div className="uf-pay-row">
    {[
      { label: 'VISA', cls: 'uf-pay-visa' },
      { label: 'MasterCard', cls: 'uf-pay-mc' },
    ].map((p) => (
      <span key={p.label} className={`uf-pay-chip ${p.cls}`}>{p.label}</span>
    ))}
  </div>
);

const FooterHeading = ({ children }) => <h4 className="uf-col-title">{children}</h4>;

const UserFooter = () => {
  const navigate = useNavigate();

  return (
    <footer className="uf-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        .uf-root {
          --uf-green: #22c55e;
          --uf-green-soft: #4ade80;
          --uf-orange: #f97316;
          --uf-ink: #0f172a;
          --uf-ink-2: #111827;
          --uf-ink-3: #0b1120;
          --uf-line: #1f2937;
          --uf-muted: #94a3b8;
          --uf-dim: #64748b;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #cbd5e1;
          background: var(--uf-ink-2);
          width: 100%;
          box-sizing: border-box;
        }
        .uf-root *, .uf-root *::before, .uf-root *::after { box-sizing: border-box; }

        /* ── Feature strip ── */
        .uf-features {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          background: #ffffff;
          border-bottom: 1px solid #e5e7eb;
        }
        .uf-feature {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 22px 24px;
          border-right: 1px solid #eef2f6;
          transition: background 0.2s;
        }
        .uf-feature:last-child { border-right: none; }
        .uf-feature:hover { background: #f8fafc; }
        .uf-feature-icon {
          width: 44px; height: 44px;
          border-radius: 12px;
          display: grid; place-items: center;
          background: linear-gradient(135deg, #dcfce7, #bbf7d0);
          color: #15803d;
          flex-shrink: 0;
        }
        .uf-feature-title { font-weight: 700; font-size: 14px; color: #0f172a; line-height: 1.3; }
        .uf-feature-sub { font-size: 12px; color: #64748b; margin-top: 2px; }

        /* ── Main grid ── */
        .uf-main {
          position: relative;
          display: grid;
          grid-template-columns: 1.7fr 1fr 1fr 1fr 1.5fr;
          gap: 40px;
          padding: 56px 56px 44px;
        }
        .uf-main::before {
          content: '';
          position: absolute; inset: 0 auto auto 0;
          width: 100%; height: 3px;
          background: linear-gradient(90deg, #22c55e, #84cc16 35%, #0ea5e9 70%, #f97316);
        }

        .uf-brand-row {
          display: flex; align-items: center; gap: 14px;
          cursor: pointer; margin-bottom: 18px; width: fit-content;
        }
        .uf-brand-logo {
          width: 56px; height: 56px; object-fit: contain;
          border-radius: 14px; background: #fff; padding: 6px;
        }
        .uf-brand-name { line-height: 1.05; }
        .uf-brand-name .a { display: block; color: #fff; font-weight: 800; font-size: 21px; letter-spacing: -0.4px; }
        .uf-brand-name .b { display: block; color: var(--uf-orange); font-weight: 800; font-size: 21px; letter-spacing: -0.4px; }

        .uf-about-text {
          font-size: 13.5px; line-height: 1.8; color: var(--uf-muted);
          margin: 0 0 22px; max-width: 360px;
        }

        .uf-contact-list { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
        .uf-contact-item {
          display: flex; align-items: center; gap: 12px;
          font-size: 13px; color: var(--uf-muted); word-break: break-word;
        }
        .uf-contact-icon {
          width: 30px; height: 30px; border-radius: 8px;
          display: grid; place-items: center;
          background: rgba(34, 197, 94, 0.12);
          flex-shrink: 0;
        }
        .uf-contact-item a { color: inherit; text-decoration: none; }
        .uf-contact-item a:hover { color: #f8fafc; }

        .uf-col-title {
          color: #f8fafc; font-weight: 700; font-size: 12px;
          letter-spacing: 1.3px; text-transform: uppercase;
          margin: 0 0 20px; position: relative; padding-bottom: 12px;
        }
        .uf-col-title::after {
          content: ''; position: absolute; left: 0; bottom: 0;
          width: 28px; height: 2px; border-radius: 2px;
          background: var(--uf-green);
        }

        .uf-links { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
        .uf-link {
          color: var(--uf-muted); text-decoration: none; font-size: 13.5px;
          display: inline-flex; align-items: center; gap: 6px;
          transition: color 0.15s, transform 0.15s;
        }
        .uf-link::before {
          content: ''; width: 0; height: 1.5px; background: var(--uf-green);
          transition: width 0.2s;
        }
        .uf-link:hover { color: #fff; transform: translateX(2px); }
        .uf-link:hover::before { width: 10px; }

        /* ── Install / store ── */
        .uf-install-sub { color: var(--uf-dim); font-size: 12.5px; margin: -8px 0 14px; }
        .uf-store-btn {
          display: flex; align-items: center; gap: 12px;
          background: linear-gradient(180deg, #1e293b, #172033);
          border: 1px solid #334155;
          border-radius: 12px; padding: 10px 16px;
          text-decoration: none; width: 100%; max-width: 230px;
          transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s;
        }
        .uf-store-btn:hover {
          border-color: var(--uf-green);
          transform: translateY(-2px);
          box-shadow: 0 10px 24px -12px rgba(34, 197, 94, 0.55);
        }
        .uf-store-eyebrow { display: block; color: var(--uf-muted); font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.6px; }
        .uf-store-name { display: block; color: #fff; font-size: 14px; font-weight: 700; }

        .uf-pay-title { margin-top: 28px; }
        .uf-pay-row { display: flex; gap: 8px; flex-wrap: wrap; }
        .uf-pay-chip {
          font-size: 10.5px; font-weight: 800; letter-spacing: 0.4px;
          padding: 5px 11px; border-radius: 6px;
        }
        .uf-pay-visa { background: #1a1f71; color: #fff; }
        .uf-pay-mc { background: #fff; color: #333; border: 1px solid #ddd; }

        /* ── Bottom bar ── */
        .uf-bottom {
          border-top: 1px solid var(--uf-line);
          background: var(--uf-ink-3);
          padding: 20px 56px;
          display: flex; flex-wrap: wrap;
          align-items: center; justify-content: space-between;
          gap: 18px;
        }
        .uf-copy { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; color: var(--uf-dim); }
        .uf-dot { width: 3px; height: 3px; border-radius: 50%; background: #334155; display: inline-block; }
        .uf-brand-tag { font-weight: 700; color: #e2e8f0; }
        .uf-credit-link { color: var(--uf-green); font-weight: 600; text-decoration: none; }
        .uf-credit-link:hover { color: var(--uf-green-soft); text-decoration: underline; }

        .uf-phone-card {
          display: flex; align-items: center; gap: 10px;
          padding: 8px 14px; border-radius: 10px;
          background: rgba(34, 197, 94, 0.08);
          border: 1px solid rgba(34, 197, 94, 0.25);
          text-decoration: none;
        }
        .uf-phone-card:hover { background: rgba(34, 197, 94, 0.15); }
        .uf-phone-num { font-size: 13.5px; font-weight: 700; color: var(--uf-green); }
        .uf-phone-label { font-size: 10px; color: var(--uf-dim); }

        .uf-social { display: flex; align-items: center; gap: 10px; }
        .uf-social-label { font-size: 12px; font-weight: 600; color: var(--uf-muted); margin-right: 4px; }
        .uf-social-btn {
          width: 34px; height: 34px; border-radius: 50%;
          display: grid; place-items: center;
          transition: transform 0.2s, opacity 0.2s;
        }
        .uf-social-btn:hover { transform: translateY(-2px); opacity: 0.88; }

        /* ── Responsive ── */
        @media (max-width: 1100px) {
          .uf-features { grid-template-columns: repeat(3, 1fr); }
          .uf-feature:nth-child(3) { border-right: none; }
          .uf-feature:nth-child(n+4) { border-top: 1px solid #eef2f6; }
          .uf-main { grid-template-columns: 1fr 1fr 1fr; padding: 40px 32px 32px; gap: 32px; }
          .uf-col-about, .uf-col-install { grid-column: 1 / -1; }
          .uf-bottom { padding: 20px 32px; }
        }
        @media (max-width: 640px) {
          .uf-features { grid-template-columns: 1fr 1fr; }
          .uf-feature { border-right: 1px solid #eef2f6; border-bottom: 1px solid #eef2f6; padding: 16px; }
          .uf-feature:nth-child(2n) { border-right: none; }
          .uf-feature:nth-child(n+4) { border-top: none; }
          .uf-feature:last-child { grid-column: 1 / -1; border-right: none; }
          .uf-main { grid-template-columns: 1fr 1fr; padding: 32px 20px 24px; gap: 28px 20px; }
          .uf-col-about, .uf-col-install { grid-column: 1 / -1; }
          .uf-bottom { padding: 20px; flex-direction: column; align-items: center; text-align: center; }
          .uf-copy { justify-content: center; }
        }
      `}</style>

      {/* ── Feature strip ── */}
      <div className="uf-features">
        {featureBadges.map((b) => {
          const Icon = b.icon;
          return (
            <div className="uf-feature" key={b.title}>
              <div className="uf-feature-icon"><Icon size={20} strokeWidth={2} /></div>
              <div>
                <div className="uf-feature-title">{b.title}</div>
                <div className="uf-feature-sub">{b.sub}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Main ── */}
      <div className="uf-main">
        {/* About + Contact */}
        <div className="uf-col-about">
          <div className="uf-brand-row" onClick={() => navigate('/')}>
            <img src="/UserLogo.png" alt={BRAND_NAME} className="uf-brand-logo" />
            <div className="uf-brand-name">
              <span className="a">Goldfruit</span>
              <span className="b">Food Stuff</span>
            </div>
          </div>

          <p className="uf-about-text">
            {BRAND_NAME} imports fresh fruits and vegetables from India to the UAE by air and container. Fresh, quality and trusted produce, supplied from Al Aweer Market, Dubai.
          </p>

          <ul className="uf-contact-list">
            <li className="uf-contact-item">
              <span className="uf-contact-icon"><MapPin size={15} color="#22c55e" /></span>
              {ADDRESS}
            </li>
            <li className="uf-contact-item">
              <span className="uf-contact-icon"><Phone size={15} color="#22c55e" /></span>
              <a href={`tel:${PHONE_DISPLAY.replace(/\s/g, '')}`}>{PHONE_DISPLAY}</a>
            </li>
            <li className="uf-contact-item">
              <span className="uf-contact-icon"><Mail size={15} color="#22c55e" /></span>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </li>
            <li className="uf-contact-item">
              <span className="uf-contact-icon"><Clock size={15} color="#22c55e" /></span>
              Always open
            </li>
          </ul>
        </div>

        {/* Company */}
        <div>
          <FooterHeading>Company</FooterHeading>
          <ul className="uf-links">
            {companyLinks.map((l) => (
              <li key={l.label}><Link to={l.href} className="uf-link">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Account */}
        <div>
          <FooterHeading>Account</FooterHeading>
          <ul className="uf-links">
            {accountLinks.map((l) => (
              <li key={l.label}><Link to={l.href} className="uf-link">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Corporate */}
        <div>
          <FooterHeading>Corporate</FooterHeading>
          <ul className="uf-links">
            {corporateLinks.map((l) => (
              <li key={l.label}><Link to={l.href} className="uf-link">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        {/* Install + Payments */}
        <div className="uf-col-install">
          <FooterHeading>Install App</FooterHeading>
          <p className="uf-install-sub">Available on Google Play</p>

          <a href={PLAY_STORE_URL} className="uf-store-btn" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" style={{ width: 22, height: 22, flexShrink: 0 }}>
              <path d="M3.18 23.76a2 2 0 001.94-.21l11.81-6.82-3.36-3.36L3.18 23.76z" fill="#EA4335" />
              <path d="M20.82 10.27L17.57 8.4l-3.73 3.73 3.73 3.73 3.27-1.89a2 2 0 000-3.7z" fill="#FBBC04" />
              <path d="M1.22 1.5A2 2 0 001 2.46v19.08a2 2 0 00.22.96l.11.11 10.69-10.69v-.25L1.33 1.39l-.11.11z" fill="#4285F4" />
              <path d="M13.57 13.57L3.12 24a2 2 0 001.94-.21l11.81-6.82-3.3-3.4z" fill="#34A853" />
            </svg>
            <div>
              <span className="uf-store-eyebrow">Get it on</span>
              <span className="uf-store-name">Google Play</span>
            </div>
          </a>

          <div style={{ marginTop: 28 }}>
            <FooterHeading>Secured Payments</FooterHeading>
            <PaymentIcons />
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="uf-bottom">
        <div className="uf-copy">
          <span>© 2026 All rights reserved</span>
          <span className="uf-dot" />
          <span className="uf-brand-tag">{BRAND_NAME}</span>
          <span className="uf-dot" />
          <span>
            Design & Development by{' '}
            <a href={DEVELOPER_URL} target="_blank" rel="noopener noreferrer" className="uf-credit-link">Ands Cloud</a>
          </span>
        </div>

        <a href={`tel:${PHONE_DISPLAY.replace(/\s/g, '')}`} className="uf-phone-card">
          <Phone size={15} color="#22c55e" />
          <div>
            <div className="uf-phone-num">{PHONE_DISPLAY}</div>
            <div className="uf-phone-label">Call / WhatsApp</div>
          </div>
        </a>

        <div className="uf-social">
          <span className="uf-social-label">Follow Us</span>

          <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className="uf-social-btn" style={{ background: '#1877f2' }} aria-label="Facebook">
            <svg viewBox="0 0 24 24" fill="white" width="15" height="15">
              <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
            </svg>
          </a>

          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="uf-social-btn" style={{ background: 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285AEB 90%)' }} aria-label="Instagram">
            <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="15" height="15">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="white" stroke="none" />
            </svg>
          </a>

          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="uf-social-btn" style={{ background: '#25d366' }} aria-label="WhatsApp">
            <svg viewBox="0 0 24 24" fill="white" width="15" height="15">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.558 4.122 1.532 5.855L.057 23.535a.75.75 0 00.916.918l5.803-1.46A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.7-.498-5.253-1.37l-.376-.214-3.898.981.998-3.792-.234-.389A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
};

export default UserFooter;