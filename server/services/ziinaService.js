const BASE = process.env.ZIINA_BASE_URL || 'https://api-v2.ziina.com/api';

async function ziinaRequest(token, path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || `Ziina error ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Payment intent banata hai, redirect_url return karta hai
exports.createPaymentIntent = ({ token, test, amountAed, successUrl, cancelUrl }) =>
  ziinaRequest(token, '/payment_intent', {
    method: 'POST',
    body: JSON.stringify({
      amount: Math.round(Number(amountAed) * 100), // fils (docs mein confirm karein)
      currency_code: 'AED',
      success_url: successUrl,
      cancel_url: cancelUrl,
      test: !!test,
    }),
  });

exports.getPaymentIntent = (token, id) =>
  ziinaRequest(token, `/payment_intent/${id}`, { method: 'GET' });