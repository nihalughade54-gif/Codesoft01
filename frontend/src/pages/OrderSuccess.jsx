import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { formatPrice } from '../currency.js';
import './OrderSuccess.css';

export default function OrderSuccess() {
  const { state } = useLocation();
  const navigate = useNavigate();

  if (!state) {
    return (
      <div className="container order-success">
        <p>No recent order found.</p>
        <button className="btn btn-primary" onClick={() => navigate('/')}>Back to shop</button>
      </div>
    );
  }

  return (
    <div className="container order-success">
      <CheckCircle2 size={56} color="#16a34a" strokeWidth={1.7} />
      <h2>Order confirmed</h2>
      <p>Thanks for shopping with SHOPNEST. Your order <strong>{state.orderId}</strong> is being prepared.</p>
      {state.payment?.label && (
        <p className="orders-muted">Payment method: <strong>{state.payment.label}</strong></p>
      )}
      <p className="order-total">
        {state.payment?.method === 'cod' ? 'Amount due on delivery: ' : 'Total paid: '}
        {formatPrice(state.total)}
      </p>
      <button className="btn btn-primary" onClick={() => navigate('/')}>Continue shopping</button>
      <Link to="/orders" className="btn btn-ghost">View my orders</Link>
    </div>
  );
}
