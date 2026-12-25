import { Router } from 'express';
import { FREE_SHIPPING_OVER, SHIPPING_FEE } from '../data/pricing.js';
import { readTable, writeTable } from '../data/db.js';
import { requireAuth } from '../middleware/auth.js';
import { products } from '../data/products.js';

const router = Router();

// Creates an order after "charging" the card.
// This SIMULATES payment processing — no real gateway is called.
// To go live, replace the block below with a call to your payment
// provider's server-side API (e.g. Stripe PaymentIntents) and only
// create the order once that call confirms success.
router.post('/', requireAuth, (req, res) => {
  const { items, shipping, card, paymentMethod, paymentDetails } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty.' });
  }
  if (!shipping?.fullName || !shipping?.address || !shipping?.city || !shipping?.zip) {
    return res.status(400).json({ error: 'Complete shipping address is required.' });
  }
  if ((shipping.country || 'India') === 'India' && !/^[1-9]\d{5}$/.test(shipping.zip)) {
    return res.status(400).json({ error: 'Enter a valid 6-digit PIN code.' });
  }
  const validItem = (item) =>
    products.some((p) => p.id === item?.id) && Number.isInteger(item.qty) && item.qty >= 1 && item.qty <= 99;
  if (!items.every(validItem)) {
    return res.status(400).json({ error: 'Your bag has an invalid item or quantity.' });
  }

  // Recompute totals server-side from the catalog — never trust client-sent prices.
  let subtotal = 0;
  const lineItems = items.map((item) => {
    const product = products.find((p) => p.id === item.id);
    subtotal += product.price * item.qty;
    return { id: product.id, name: product.name, price: product.price, qty: item.qty };
  });
  const shippingCost = subtotal > FREE_SHIPPING_OVER ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingCost;

  // Validate selected Amazon-style payment method (default to 'card' for legacy payloads).
  const method = (paymentMethod || 'card').toLowerCase();
  let payment;

  if (method === 'card') {
    const cardDigits = (card?.number || '').replace(/\s/g, '');
    if (cardDigits.length !== 16 || !/^\d{2}\/\d{2}$/.test(card?.expiry || '') || (card?.cvc || '').length < 3) {
      return res.status(400).json({ error: 'Invalid card details.' });
    }
    const last4 = cardDigits.slice(-4);
    const network = cardDigits.startsWith('4')
      ? 'Visa'
      : cardDigits.startsWith('5')
        ? 'Mastercard'
        : cardDigits.startsWith('6')
          ? 'RuPay'
          : 'Card';
    payment = { method: 'card', label: `${network} ending •••• ${last4}` };
  } else if (method === 'upi') {
    const upiId = (paymentDetails?.upiId || '').trim();
    const upiApp = (paymentDetails?.upiApp || 'UPI').trim();
    if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) {
      return res.status(400).json({ error: 'Enter a valid UPI ID (e.g. name@okaxis).' });
    }
    payment = { method: 'upi', label: `${upiApp} (${upiId})` };
  } else if (method === 'netbanking') {
    const bank = (paymentDetails?.bank || '').trim();
    if (!bank) {
      return res.status(400).json({ error: 'Select a bank for Net Banking.' });
    }
    payment = { method: 'netbanking', label: `Net Banking · ${bank}` };
  } else if (method === 'emi') {
    const months = Number(paymentDetails?.tenure);
    const rates = { 3: total >= 10000 ? 0 : 11, 6: 12, 9: 13, 12: 14 };
    if (!(months in rates)) {
      return res.status(400).json({ error: 'Select a valid EMI plan.' });
    }
    const bank = (paymentDetails?.bank || 'Card EMI').trim();
    const rate = rates[months];
    const monthly = rate === 0
      ? Math.round(total / months)
      : Math.round((total * (rate / 12 / 100) * Math.pow(1 + rate / 12 / 100, months)) / (Math.pow(1 + rate / 12 / 100, months) - 1));
    payment = {
      method: 'emi',
      label: `${bank} · ${months} mo × ₹${monthly.toLocaleString('en-IN')}${rate === 0 ? ' (No Cost)' : ''}`
    };
  } else if (method === 'cod') {
    payment = { method: 'cod', label: 'Cash / Pay on Delivery' };
  } else {
    return res.status(400).json({ error: 'Unsupported payment method.' });
  }

  const order = {
    id: `NX-${Math.floor(100000 + Math.random() * 900000)}`,
    userId: req.user.id,
    items: lineItems,
    shipping,
    payment,
    subtotal,
    shippingCost,
    currency: 'INR',
    total,
    status: method === 'cod' ? 'confirmed (Pay on Delivery)' : 'confirmed',
    createdAt: new Date().toISOString()
  };

  const orders = readTable('orders');
  writeTable('orders', [...orders, order]);

  res.status(201).json({ order });
});

router.get('/', requireAuth, (req, res) => {
  const orders = readTable('orders').filter((o) => o.userId === req.user.id);
  res.json({ orders });
});

router.get('/:id', requireAuth, (req, res) => {
  const order = readTable('orders').find((o) => o.id === req.params.id && o.userId === req.user.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json({ order });
});

export default router;
