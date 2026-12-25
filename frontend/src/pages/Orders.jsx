import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { formatPrice } from '../currency.js';
import './Orders.css';

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getOrders()
      .then((data) => setOrders([...data.orders].reverse()))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="container orders">
      <h2>My orders</h2>
      {error && <div className="auth-error">{error}</div>}
      {!error && !orders && <p className="orders-muted">Loading…</p>}
      {orders?.length === 0 && (
        <p className="orders-muted">
          No orders yet. <Link to="/">Start shopping</Link>
        </p>
      )}
      {orders?.map((order) => {
        // Orders saved before the switch to rupees have no currency and were in dollars.
        const money = (n) => (order.currency === 'INR' ? formatPrice(n) : `$${n.toFixed(2)}`);
        return (
          <article className="order card" key={order.id}>
            <header>
              <div>
                <strong>{order.id}</strong>
                <span>{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</span>
              </div>
              <span className="badge badge-success">{order.status}</span>
            </header>
            <ul>
              {order.items.map((item) => (
                <li key={item.id}>
                  <Link to={`/product/${item.id}`}>{item.name}</Link>
                  <span>× {item.qty}</span>
                  <span>{money(item.price * item.qty)}</span>
                </li>
              ))}
            </ul>
            <footer>
              <div className="order-foot-left">
                <span>Total</span>
                {order.payment?.label && (
                  <small className="order-payment-label">{order.payment.label}</small>
                )}
              </div>
              <strong>{money(order.total)}</strong>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
