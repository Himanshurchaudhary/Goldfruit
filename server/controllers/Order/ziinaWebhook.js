const PaymentSetting = require('../../models/dependence/PaymentSetting');
const Order = require('../../models/Order');
const ziina = require('../../services/ziinaService');

exports.ziinaWebhook = async (req, res) => {
  res.sendStatus(200); // Turant 200, taaki Ziina retry na kare

  try {
    const piId = req.body?.data?.id || req.body?.id;
    if (!piId) return;

    const cfg = await PaymentSetting.findOne({ gatewayName: 'Ziina' });
    if (!cfg) return;

    // Webhook body par bharosa nahi, Ziina se status dobara fetch karein
    const pi = await ziina.getPaymentIntent(cfg.secretKey, piId);
    if (pi.status !== 'completed') return;

    const order = await Order.findOne({ ziinaPaymentIntentId: piId });
    if (!order || order.paymentStatus === 'Paid') return; // idempotent

    await Order.findByIdAndUpdate(order.id, { paymentStatus: 'Paid' });
    await Order.pushStatusHistory(order.id, order.status, 'Ziina payment confirmed');
  } catch (err) {
    console.error('[Ziina webhook]', err.message);
  }
};