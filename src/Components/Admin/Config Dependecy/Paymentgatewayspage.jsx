import { useState, useEffect, useCallback } from "react";

// ── Config ────────────────────────────────────────────────────────────────────
const API_BASE = `${import.meta.env.VITE_API_URL}/api/payment`;
const getToken = () => localStorage.getItem("adminToken") || "";

const apiFetch = async (path, options = {}) => {
  const isFormData = options.body instanceof FormData;
  const headers = {
    Authorization: `Bearer ${getToken()}`,
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
};

// Masked values from the server look like "sk_test_****abcd"
const isMasked = (v) => !v || String(v).includes("****");

// ZIINA: naya gateway add kiya
const GATEWAYS = [
  { name: "Stripe" },
  { name: "Razorpay" },
  { name: "Ziina" },
];

// ── Toast ─────────────────────────────────────────────────────────────────────
const Toast = ({ toasts, remove }) => (
  <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
    {toasts.map((t) => (
      <div
        key={t.id}
        onClick={() => remove(t.id)}
        className={`pointer-events-auto cursor-pointer px-4 py-3 rounded-lg text-sm font-medium shadow-lg
          ${t.type === "error"
            ? "bg-red-50 border border-red-200 text-red-700"
            : "bg-green-50 border border-green-200 text-green-700"}`}
        style={{ minWidth: 240, animation: "slideIn .25s ease" }}
      >
        {t.msg}
      </div>
    ))}
  </div>
);

// ── Toggle ────────────────────────────────────────────────────────────────────
const Toggle = ({ checked, onChange, disabled }) => (
  <div className="flex items-center gap-2">
    <span className={`text-sm font-semibold ${checked ? "text-green-600" : "text-slate-400"}`}>
      {checked ? "On" : "Off"}
    </span>
    <button
      type="button"
      onClick={onChange}
      disabled={disabled}
      className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none
        ${checked ? "bg-green-500" : "bg-slate-300"}
        ${disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
    >
      <span
        className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all duration-200
          ${checked ? "left-[26px]" : "left-0.5"}`}
      />
    </button>
  </div>
);

// ── Gateway logo ──────────────────────────────────────────────────────────────
const GatewayLogo = ({ name, logoUrl }) => {
  if (logoUrl) {
    return (
      <div className="flex items-center justify-center h-20 py-4">
        <img src={logoUrl} alt={name} className="max-h-16 object-contain" />
      </div>
    );
  }
  if (name === "Stripe") {
    return (
      <div className="flex items-center justify-center h-20">
        <span style={{ fontFamily: "'Helvetica Neue', sans-serif", fontSize: 42, fontWeight: 700, color: "#635BFF", letterSpacing: -1 }}>
          stripe
        </span>
      </div>
    );
  }
  // ZIINA: text logo
  if (name === "Ziina") {
    return (
      <div className="flex items-center justify-center h-20">
        <span style={{ fontFamily: "'Helvetica Neue', sans-serif", fontSize: 40, fontWeight: 800, color: "#9626ff", letterSpacing: -1 }}>
          ZIINA
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center h-20 gap-2">
      <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
        <polygon points="18,2 34,32 2,32" fill="#2D81F7" />
        <polygon points="18,10 28,32 8,32" fill="#072654" opacity="0.5" />
      </svg>
      <span style={{ fontFamily: "'Helvetica Neue', sans-serif", fontSize: 28, fontWeight: 700, color: "#072654" }}>
        Razorpay
      </span>
    </div>
  );
};

// ── Fields per gateway ────────────────────────────────────────────────────────
const getFields = (name) => {
  if (name === "Stripe") {
    return [
      { key: "secretKey",     label: "Secret Key",            placeholder: "sk_test_...", required: true },
      { key: "publishedKey",  label: "Published Key",         placeholder: "pk_test_...", required: true },
      { key: "webhookSecret", label: "Webhook Signing Secret", placeholder: "whsec_... (optional, needed for webhooks)", required: false },
      { key: "title",         label: "Payment Gateway Title", placeholder: "Stripe", required: true },
    ];
  }
  // ZIINA: sirf access token aur title chahiye, publishable key nahi hoti
  if (name === "Ziina") {
    return [
      { key: "secretKey", label: "Access Token",          placeholder: "Ziina OAuth access token", required: true },
      { key: "title",     label: "Payment Gateway Title", placeholder: "Ziina",                    required: true },
    ];
  }
  return [
    { key: "publishedKey", label: "Key",                   placeholder: "rzp_test_...",        required: true },
    { key: "secretKey",    label: "Secret",                placeholder: "Your Razorpay secret", required: true },
    { key: "title",        label: "Payment Gateway Title", placeholder: "Razorpay",            required: true },
  ];
};

const INPUT_CLS =
  "w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition";

// ── Single gateway card ───────────────────────────────────────────────────────
const GatewayCard = ({ gatewayMeta, initial, onSave }) => {
  const { name } = gatewayMeta;
  const fields = getFields(name);
  const isZiina = name === "Ziina"; // ZIINA

  const buildForm = (src) => ({
    mode:          src?.mode          || "Test",
    secretKey:     src?.secretKey     || "",
    publishedKey:  src?.publishedKey  || "",
    webhookSecret: src?.webhookSecret || "",
    title:         src?.title         || name,
    status:        src?.status        ?? false,
  });

  const [form, setForm]           = useState(() => buildForm(initial));
  const [logoFile, setLogoFile]   = useState(null);
  const [logoPreview, setLogoPreview] = useState(initial?.logo || null);
  const [saving, setSaving]       = useState(false);
  const [toggling, setToggling]   = useState(false);

  // Re-sync when the parent reloads the settings
  useEffect(() => {
    if (initial) {
      setForm(buildForm(initial));
      setLogoPreview(initial.logo || null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial, name]);

  const handleChange = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleToggle = async () => {
    setToggling(true);
    try {
      const data = await apiFetch(`/toggle/${name}`, { method: "PATCH" });
      setForm((p) => ({ ...p, status: data.status }));
      onSave(name, { ...(initial || {}), gatewayName: name, status: data.status }, data.message);
    } catch (err) {
      onSave(name, null, err.message, "error");
    } finally {
      setToggling(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("gatewayName", name);
      fd.append("status", String(form.status));
      fd.append("mode", form.mode);
      fd.append("title", form.title);

      // ZIINA: publishedKey sirf Stripe/Razorpay ke liye bhejte hain
      if (!isZiina) fd.append("publishedKey", form.publishedKey);

      // Masked secrets are not sent, so the stored value stays as it is
      if (!isMasked(form.secretKey)) fd.append("secretKey", form.secretKey);
      if (!isZiina && !isMasked(form.webhookSecret)) fd.append("webhookSecret", form.webhookSecret);
      if (logoFile) fd.append("logo", logoFile);

      const data = await apiFetch("/update", { method: "POST", body: fd });
      setLogoFile(null);
      onSave(name, data.settings, `${name} saved successfully!`);
    } catch (err) {
      onSave(name, null, err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-base font-extrabold tracking-widest text-slate-800 uppercase">{name}</h2>
        <Toggle checked={form.status} onChange={handleToggle} disabled={toggling} />
      </div>

      <div className="px-6 pt-5 pb-2 border-b border-gray-50">
        <GatewayLogo name={name} logoUrl={logoPreview} />
      </div>

      <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
        {/* Mode dropdown */}
        <div>
          <label className="block text-sm text-slate-600 mb-1.5">Mode</label>
          <select
            value={form.mode}
            onChange={(e) => handleChange("mode", e.target.value)}
            className={INPUT_CLS}
          >
            <option value="Test">Test</option>
            <option value="Live">Live</option>
          </select>
        </div>

        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-sm text-slate-600 mb-1.5">
              {f.label} {f.required && <span className="text-red-500">*</span>}
            </label>
            <input
              required={f.required}
              value={form[f.key]}
              onChange={(e) => handleChange(f.key, e.target.value)}
              placeholder={f.placeholder}
              className={`${INPUT_CLS} font-mono`}
            />
            {isMasked(form[f.key]) && form[f.key] && (
              <p className="text-xs text-slate-400 mt-1">
                Saved value is hidden. Type a new value only if you want to replace it.
              </p>
            )}
          </div>
        ))}

        {/* Logo */}
        <div>
          <label className="block text-sm text-slate-600 mb-1.5">Choose Logo</label>
          <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden text-sm">
            <label className="px-4 py-2.5 bg-gray-50 text-slate-600 cursor-pointer hover:bg-gray-100 transition border-r border-slate-200 whitespace-nowrap">
              Choose File
              <input type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
            </label>
            <span className="px-4 py-2.5 text-slate-400 truncate">
              {logoFile ? logoFile.name : "No file chosen"}
            </span>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white text-sm font-semibold rounded-lg shadow-sm transition"
          >
            {saving ? "Saving…" : "Save And Update"}
          </button>
        </div>
      </form>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────────────────
export default function PaymentGatewaysPage() {
  const [settings, setSettings] = useState({});
  const [fetching, setFetching] = useState(true);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((msg, type = "success") => {
    const id = Date.now() + Math.random();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  }, []);

  const removeToast = (id) => setToasts((p) => p.filter((t) => t.id !== id));

  const fetchSettings = useCallback(async () => {
    setFetching(true);
    try {
      const data = await apiFetch("/all");
      const map = {};
      (data.settings || []).forEach((s) => { map[s.gatewayName] = s; });
      setSettings(map);
    } catch (err) {
      addToast(err.message, "error");
    } finally {
      setFetching(false);
    }
  }, [addToast]);

  useEffect(() => { fetchSettings(); }, [fetchSettings]);

  const handleSave = (name, updated, msg, type = "success") => {
    if (updated) setSettings((p) => ({ ...p, [name]: updated }));
    addToast(msg, type);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6 md:p-8">
      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
      `}</style>

      <Toast toasts={toasts} remove={removeToast} />

      <h1 className="text-2xl font-bold text-slate-800 mb-6">Payment Gateways</h1>

      {fetching ? (
        <div className="flex items-center justify-center py-24 text-slate-400 text-sm">
          Loading gateway settings…
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {GATEWAYS.map((gw) => (
            <GatewayCard
              key={gw.name}
              gatewayMeta={gw}
              initial={settings[gw.name] || null}
              onSave={handleSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}