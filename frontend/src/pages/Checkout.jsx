import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Lock,
  CreditCard,
  Smartphone,
  Landmark,
  CalendarClock,
  Banknote,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../api.js';
import { formatPrice, FREE_SHIPPING_OVER, SHIPPING_FEE } from '../currency.js';
import './Checkout.css';

const UPI_APPS = [
  { id: 'Google Pay', suffix: '@okaxis' },
  { id: 'PhonePe', suffix: '@ybl' },
  { id: 'Paytm', suffix: '@paytm' },
  { id: 'BHIM', suffix: '@upi' }
];

const BANKS = [
  'HDFC Bank',
  'ICICI Bank',
  'State Bank of India',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Punjab National Bank'
];

const EMI_TENURES = [
  { months: 3, rate: 0, label: 'No Cost EMI' },
  { months: 6, rate: 12, label: '12% p.a.' },
  { months: 9, rate: 13, label: '13% p.a.' },
  { months: 12, rate: 14, label: '14% p.a.' }
];

function formatCardNumber(value) {
  return value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(value) {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

function calcEmi(total, months, annualRate) {
  if (!annualRate) return Math.round(total / months);
  const r = annualRate / 12 / 100;
  return Math.round((total * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1));
}

export default function Checkout() {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'India'
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiApp, setUpiApp] = useState('Google Pay');
  const [upiId, setUpiId] = useState('');
  const [card, setCard] = useState({ number: '', expiry: '', cvc: '', name: '' });
  const [bank, setBank] = useState('HDFC Bank');
  const [emiBank, setEmiBank] = useState('HDFC Bank');
  const [emiTenure, setEmiTenure] = useState(3);

  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);
  const [serverError, setServerError] = useState('');
  const [placedOrder, setPlacedOrder] = useState(null);

  const shippingCost = subtotal > FREE_SHIPPING_OVER || subtotal === 0 ? 0 : SHIPPING_FEE;
  const total = subtotal + shippingCost;
  const isIndia = shipping.country === 'India';

  function validate() {
    const errs = {};
    if (!shipping.fullName.trim()) errs.fullName = 'Required';
    if (!shipping.address.trim()) errs.address = 'Required';
    if (!shipping.city.trim()) errs.city = 'Required';
    if (!shipping.state.trim()) errs.state = 'Required';
    if (!shipping.zip.trim()) errs.zip = 'Required';
    else if (isIndia && !/^[1-9]\d{5}$/.test(shipping.zip)) errs.zip = 'Enter a valid 6-digit PIN code';

    if (paymentMethod === 'upi') {
      if (!/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upiId.trim())) {
        errs.upiId = 'Enter a valid UPI ID (e.g. name@okaxis)';
      }
    } else if (paymentMethod === 'card') {
      if (card.number.replace(/\s/g, '').length !== 16) errs.number = 'Enter a valid 16-digit card number';
      if (!/^\d{2}\/\d{2}$/.test(card.expiry)) errs.expiry = 'Use MM/YY format';
      if (card.cvc.length < 3) errs.cvc = 'Enter a valid CVV';
      if (!card.name.trim()) errs.cardName = 'Required';
    } else if (paymentMethod === 'netbanking') {
      if (!bank) errs.bank = 'Please select a bank';
    } else if (paymentMethod === 'emi') {
      if (!emiBank) errs.emiBank = 'Please select a bank';
    }
    return errs;
  }

  async function handlePay(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    setServerError('');
    if (Object.keys(errs).length > 0) return;

    setProcessing(true);
    try {
      const payload = {
        items: items.map((i) => ({ id: i.id, qty: i.qty })),
        shipping,
        paymentMethod,
        card: paymentMethod === 'card' ? card : undefined,
        paymentDetails:
          paymentMethod === 'upi'
            ? { upiApp, upiId: upiId.trim() }
            : paymentMethod === 'netbanking'
              ? { bank }
              : paymentMethod === 'emi'
                ? { bank: emiBank, tenure: emiTenure }
                : undefined
      };
      const { order } = await api.createOrder(payload);
      clearCart();
      setPlacedOrder(order);
    } catch (err) {
      setServerError(err.message || 'Could not place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  }

  if (placedOrder) {
    return (
      <div className="container order-placed-view">
        <div className="order-placed-card card">
          <div className="order-placed-icon">
            <CheckCircle2 size={46} strokeWidth={1.8} />
          </div>
          <h2>Order Placed!</h2>
          <p className="order-placed-sub">
            Thank you, <strong>{placedOrder.shipping?.fullName || user?.name}</strong>. Your order has been placed successfully.
          </p>

          <div className="order-placed-details">
            <div>
              <span>Order ID</span>
              <strong>{placedOrder.id}</strong>
            </div>
            <div>
              <span>Payment Method</span>
              <strong>{placedOrder.payment?.label || 'Pay on Delivery'}</strong>
            </div>
            <div>
              <span>Deliver to</span>
              <strong>
                {placedOrder.shipping?.address}, {placedOrder.shipping?.city} - {placedOrder.shipping?.zip}
              </strong>
            </div>
            <div className="op-total">
              <span>{placedOrder.payment?.method === 'cod' ? 'Amount Due on Delivery' : 'Total Paid'}</span>
              <strong>{formatPrice(placedOrder.total)}</strong>
            </div>
          </div>

          <div className="order-placed-actions">
            <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
              Continue shopping
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => navigate('/orders')}>
              View my orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container checkout-empty">
        <h2>Your bag is empty</h2>
        <p>Add something you love before checking out.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Browse products</button>
      </div>
    );
  }

  const ctaLabel =
    paymentMethod === 'cod'
      ? `Place Order · ${formatPrice(total)}`
      : `Place Order · Pay ${formatPrice(total)}`;

  return (
    <div className="container checkout">
      <form className="checkout-form" onSubmit={handlePay}>
        <section className="checkout-section card">
          <h3><span className="step-num">1</span> Delivery address</h3>
          <div className="form-grid">
            <label className="span-2">
              Full name
              <input
                value={shipping.fullName}
                onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
              />
              {errors.fullName && <span className="field-error">{errors.fullName}</span>}
            </label>
            <label className="span-2">
              Street address
              <input
                value={shipping.address}
                onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                placeholder="12, MG Road, Flat 402"
              />
              {errors.address && <span className="field-error">{errors.address}</span>}
            </label>
            <label>
              City
              <input value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </label>
            <label>
              State
              <input value={shipping.state} onChange={(e) => setShipping({ ...shipping, state: e.target.value })} />
              {errors.state && <span className="field-error">{errors.state}</span>}
            </label>
            <label>
              {isIndia ? 'PIN code' : 'Postal code'}
              <input value={shipping.zip} onChange={(e) => setShipping({ ...shipping, zip: e.target.value })} />
              {errors.zip && <span className="field-error">{errors.zip}</span>}
            </label>
            <label>
              Country
              <select
                value={shipping.country}
                onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
              >
                <option>India</option>
                <option>United States</option>
                <option>Canada</option>
                <option>United Kingdom</option>
                <option>Australia</option>
              </select>
            </label>
          </div>
        </section>

        <section className="checkout-section card">
          <h3><span className="step-num">2</span> Payment method</h3>

          <div className="pm-list" role="radiogroup" aria-label="Payment method">
            {/* UPI */}
            <div className={`pm-option ${paymentMethod === 'upi' ? 'selected' : ''}`}>
              <label className="pm-head">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'upi'}
                  onChange={() => {
                    setPaymentMethod('upi');
                    setErrors({});
                  }}
                />
                <span className="pm-radio" />
                <span className="pm-icon upi"><Smartphone size={18} /></span>
                <div className="pm-title-group">
                  <strong>UPI</strong>
                  <span>Pay instantly with Google Pay, PhonePe, Paytm, or any UPI app</span>
                </div>
                <span className="pm-tag recommended">Fastest</span>
              </label>

              {paymentMethod === 'upi' && (
                <div className="pm-body">
                  <div className="upi-apps">
                    {UPI_APPS.map((app) => (
                      <button
                        key={app.id}
                        type="button"
                        className={`upi-app-chip ${upiApp === app.id ? 'active' : ''}`}
                        onClick={() => {
                          setUpiApp(app.id);
                          if (!upiId.includes('@')) setUpiId((user?.name?.split(' ')[0] || 'you').toLowerCase() + app.suffix);
                        }}
                      >
                        {app.id}
                      </button>
                    ))}
                  </div>

                  <label className="pm-field">
                    Enter your UPI ID
                    <input
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okaxis"
                    />
                    {errors.upiId && <span className="field-error">{errors.upiId}</span>}
                  </label>
                  <p className="pm-hint">
                    <CheckCircle2 size={13} /> A simulated payment request will be sent to {upiApp}.
                  </p>
                </div>
              )}
            </div>

            {/* Credit / Debit Card */}
            <div className={`pm-option ${paymentMethod === 'card' ? 'selected' : ''}`}>
              <label className="pm-head">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'card'}
                  onChange={() => {
                    setPaymentMethod('card');
                    setErrors({});
                  }}
                />
                <span className="pm-radio" />
                <span className="pm-icon card-ic"><CreditCard size={18} /></span>
                <div className="pm-title-group">
                  <strong>Credit or Debit Card</strong>
                  <span>Visa, Mastercard, RuPay & more</span>
                </div>
                <div className="card-brands">
                  <span>VISA</span>
                  <span>MC</span>
                  <span>RuPay</span>
                </div>
              </label>

              {paymentMethod === 'card' && (
                <div className="pm-body">
                  <div className="form-grid">
                    <label className="span-2">
                      Card number
                      <input
                        value={card.number}
                        onChange={(e) => setCard({ ...card, number: formatCardNumber(e.target.value) })}
                        placeholder="4242 4242 4242 4242"
                        inputMode="numeric"
                      />
                      {errors.number && <span className="field-error">{errors.number}</span>}
                    </label>
                    <label>
                      Expiry date
                      <input
                        value={card.expiry}
                        onChange={(e) => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                        placeholder="MM/YY"
                        inputMode="numeric"
                      />
                      {errors.expiry && <span className="field-error">{errors.expiry}</span>}
                    </label>
                    <label>
                      CVV
                      <input
                        value={card.cvc}
                        onChange={(e) => setCard({ ...card, cvc: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        placeholder="123"
                        inputMode="numeric"
                      />
                      {errors.cvc && <span className="field-error">{errors.cvc}</span>}
                    </label>
                    <label className="span-2">
                      Name on card
                      <input
                        value={card.name}
                        onChange={(e) => setCard({ ...card, name: e.target.value })}
                        placeholder={shipping.fullName || 'Cardholder name'}
                      />
                      {errors.cardName && <span className="field-error">{errors.cardName}</span>}
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Net Banking */}
            <div className={`pm-option ${paymentMethod === 'netbanking' ? 'selected' : ''}`}>
              <label className="pm-head">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'netbanking'}
                  onChange={() => {
                    setPaymentMethod('netbanking');
                    setErrors({});
                  }}
                />
                <span className="pm-radio" />
                <span className="pm-icon bank"><Landmark size={18} /></span>
                <div className="pm-title-group">
                  <strong>Net Banking</strong>
                  <span>Pay directly from your bank account</span>
                </div>
              </label>

              {paymentMethod === 'netbanking' && (
                <div className="pm-body">
                  <label className="pm-field">
                    Choose your bank
                    <select value={bank} onChange={(e) => setBank(e.target.value)}>
                      {BANKS.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    {errors.bank && <span className="field-error">{errors.bank}</span>}
                  </label>
                </div>
              )}
            </div>

            {/* EMI */}
            <div className={`pm-option ${paymentMethod === 'emi' ? 'selected' : ''}`}>
              <label className="pm-head">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'emi'}
                  onChange={() => {
                    setPaymentMethod('emi');
                    setErrors({});
                  }}
                />
                <span className="pm-radio" />
                <span className="pm-icon emi"><CalendarClock size={18} /></span>
                <div className="pm-title-group">
                  <strong>EMI (Easy Installments)</strong>
                  <span>Split your payment into affordable monthly plans</span>
                </div>
                {total >= 10000 && <span className="pm-tag nocost">No Cost</span>}
              </label>

              {paymentMethod === 'emi' && (
                <div className="pm-body">
                  <label className="pm-field" style={{ marginBottom: 12 }}>
                    Select issuing bank
                    <select value={emiBank} onChange={(e) => setEmiBank(e.target.value)}>
                      {BANKS.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                  </label>
                  <div className="emi-plans">
                    {EMI_TENURES.map((plan) => {
                      const rate = plan.months === 3 && total >= 10000 ? 0 : plan.rate || 11;
                      const monthly = calcEmi(total, plan.months, rate);
                      const active = emiTenure === plan.months;
                      return (
                        <button
                          key={plan.months}
                          type="button"
                          className={`emi-plan ${active ? 'active' : ''}`}
                          onClick={() => setEmiTenure(plan.months)}
                        >
                          <div className="emi-plan-top">
                            <strong>{plan.months} months</strong>
                            <span>{rate === 0 ? 'No Cost EMI' : `${rate}% p.a.`}</span>
                          </div>
                          <div className="emi-plan-amt">{formatPrice(monthly)} / month</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Cash on Delivery */}
            <div className={`pm-option ${paymentMethod === 'cod' ? 'selected' : ''}`}>
              <label className="pm-head">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => {
                    setPaymentMethod('cod');
                    setErrors({});
                  }}
                />
                <span className="pm-radio" />
                <span className="pm-icon cod"><Banknote size={18} /></span>
                <div className="pm-title-group">
                  <strong>Cash on Delivery / Pay on Delivery</strong>
                  <span>Pay with cash, card, or UPI when your order arrives</span>
                </div>
              </label>

              {paymentMethod === 'cod' && (
                <div className="pm-body">
                  <p className="pm-hint">
                    <ShieldCheck size={14} /> Scan a QR code or pay cash at your doorstep. No extra fee.
                  </p>
                </div>
              )}
            </div>
          </div>

          <p className="secure-note"><Lock size={13} /> Demo checkout — no real payment is processed.</p>
        </section>

        {serverError && <div className="auth-error">{serverError}</div>}

        <button className="btn btn-primary btn-full pay-btn" disabled={processing}>
          {processing ? 'Placing order…' : ctaLabel}
        </button>
      </form>

      <aside className="order-summary card">
        <h3>Order summary</h3>
        <div className="summary-items">
          {items.map((item) => (
            <div className="summary-item" key={item.id}>
              <img src={item.image || `/products/${item.seed}.png`} alt={item.name} />
              <div>
                <p>{item.name}</p>
                <span>Qty {item.qty}</span>
              </div>
              <strong>{formatPrice(item.price * item.qty)}</strong>
            </div>
          ))}
        </div>
        <div className="summary-line"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="summary-line"><span>Delivery</span><span>{shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}</span></div>
        <div className="summary-line total"><span>Order Total</span><span>{formatPrice(total)}</span></div>
        <p className="secure-note"><ShieldCheck size={14} /> Safe and secure payments · All taxes included.</p>
      </aside>
    </div>
  );
}
