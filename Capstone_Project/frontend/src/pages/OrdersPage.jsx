import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, CheckCircle2, Truck, MapPin, CreditCard, RefreshCw } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STEPS = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function OrdersPage() {
  const { user, isFarmer } = useAuth();
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const data = await api.getMyOrders();
      setOrders(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const handleCancel = async (orderId) => {
    try {
      await api.cancelOrder(orderId, 'Cancelled by buyer before dispatch');
      showToast('Order cancelled and stock released back to farm');
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleAdvance = async (order) => {
    const idx = STEPS.indexOf(order.status);
    if (idx < 0 || idx >= STEPS.length - 1) return;
    const next = STEPS[idx + 1];
    try {
      await api.updateOrderStatus(order.id, { status: next });
      showToast(`Order ${order.orderNumber} updated to ${next}`);
      load();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (!user) {
    return (
      <div className="container page-section" style={{ textAlign: 'center' }}>
        <div className="card card-padded" style={{ maxWidth: 460, margin: '0 auto', padding: 40 }}>
          <h2 className="display-title" style={{ marginBottom: 8 }}>Sign in to track orders</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>View your order receipts and live delivery tracking history.</p>
          <Link to="/login" className="btn btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="display-title" style={{ fontSize: '2.1rem', marginBottom: 4 }}>My Orders &amp; Delivery Tracking</h1>
          <p style={{ color: 'var(--ink-muted)' }}>Live fulfillment updates from OrderService &amp; PaymentService</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={load}><RefreshCw size={14} /> Refresh</button>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      {loading ? (
        <div className="card card-padded">Loading your orders...</div>
      ) : orders.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: 48 }}>
          <Package size={42} color="var(--ink-muted)" style={{ margin: '0 auto 14px' }} />
          <h3 style={{ marginBottom: 6 }}>No orders placed yet</h3>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>Browse organic rice, wheat, vegetables and fruits to place your first direct-farm order.</p>
          <Link to="/marketplace" className="btn btn-primary">Explore Marketplace</Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 22 }}>
          {orders.map((order) => {
            const currentIdx = STEPS.indexOf(order.status);
            const cancelled = order.status === 'CANCELLED';

            return (
              <div key={order.id} className="card card-padded">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <h3 style={{ fontSize: '1.15rem' }}>{order.orderNumber}</h3>
                      <span className={`pill ${cancelled ? 'pill-red' : order.status === 'DELIVERED' ? 'pill-green' : 'pill-amber'}`}>
                        {order.status.replaceAll('_', ' ')}
                      </span>
                      <span className={`pill ${order.paymentStatus === 'COMPLETED' ? 'pill-green' : 'pill-blue'}`}>
                        <CreditCard size={11} /> Payment: {order.paymentStatus}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: 4 }}>
                      Placed on {new Date(order.createdAt).toLocaleString()} {order.paymentRef ? `• Ref: ${order.paymentRef}` : ''}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', fontWeight: 700 }}>ORDER TOTAL</div>
                    <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--green-900)' }}>
                      ₹{Number(order.totalAmount).toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                {/* Tracking stepper */}
                {!cancelled && (
                  <div className="stepper">
                    {STEPS.map((step, i) => {
                      const cls = i < currentIdx ? 'done' : i === currentIdx ? 'current' : '';
                      return (
                        <div key={step} className={`step-node ${cls}`}>
                          <div className="step-dot">
                            {i < currentIdx ? <CheckCircle2 size={15} /> : i === currentIdx ? <Truck size={14} /> : i + 1}
                          </div>
                          <div className="step-label">{step.replaceAll('_', ' ')}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items */}
                <div style={{ display: 'grid', gap: 8, margin: '14px 0', background: 'var(--surface-alt)', borderRadius: 14, padding: 14 }}>
                  {order.items?.map((item) => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                      <div>
                        <strong>{item.productName}</strong>{' '}
                        <span style={{ color: 'var(--ink-muted)' }}>({item.quantityKg} kg × ₹{item.unitPrice}/kg) • {item.farmerName}</span>
                      </div>
                      <strong>₹{Number(item.subtotal).toLocaleString('en-IN')}</strong>
                    </div>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', color: 'var(--ink-secondary)', paddingTop: 6, borderTop: '1px dashed var(--border-strong)' }}>
                    <MapPin size={13} /> Delivering to: {order.deliveryAddress}
                  </div>
                </div>

                {/* Timeline */}
                {order.trackingHistory?.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--ink-muted)', marginBottom: 8 }}>Tracking Timeline</div>
                    <div style={{ display: 'grid', gap: 6 }}>
                      {order.trackingHistory.map((ev) => (
                        <div key={ev.id} style={{ display: 'flex', gap: 10, fontSize: '0.83rem', color: 'var(--ink-secondary)' }}>
                          <span style={{ fontWeight: 700, minWidth: 145, color: 'var(--green-900)' }}>{new Date(ev.timestamp).toLocaleString()}</span>
                          <span><strong>{ev.status.replaceAll('_', ' ')}:</strong> {ev.note}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
                  {['PLACED', 'CONFIRMED', 'PACKED'].includes(order.status) && (
                    <button className="btn btn-danger btn-sm" onClick={() => handleCancel(order.id)}>
                      Cancel Order
                    </button>
                  )}
                  {isFarmer && !cancelled && currentIdx < STEPS.length - 1 && (
                    <button className="btn btn-primary btn-sm" onClick={() => handleAdvance(order)}>
                      Advance to {STEPS[currentIdx + 1].replaceAll('_', ' ')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
