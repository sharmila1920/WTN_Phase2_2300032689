import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingCart, CreditCard, Smartphone, Landmark, Banknote, CheckCircle2, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const METHODS = [
  { id: 'UPI', label: 'UPI / QR Instant', desc: 'GPay, PhonePe, Paytm', icon: Smartphone },
  { id: 'CARD', label: 'Debit / Credit Card', desc: 'Visa, Mastercard, RuPay', icon: CreditCard },
  { id: 'NET_BANKING', label: 'Net Banking', desc: 'Direct bank settlement', icon: Landmark },
  { id: 'COD', label: 'Cash on Delivery', desc: 'Pay upon farm dispatch arrival', icon: Banknote },
];

export default function CartCheckoutPage() {
  const { items, updateQty, removeItem, clearCart, subtotal } = useCart();
  const { user, refreshUnread } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [address, setAddress] = useState(user?.location ? `${user.location}, India` : '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [method, setMethod] = useState('UPI');
  const [paymentDetail, setPaymentDetail] = useState('retailer@upi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!address.trim()) {
      setError('Please enter your delivery address.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const order = await api.placeOrder({
        items: items.map((i) => ({ productId: i.productId, quantityKg: Number(i.quantityKg) })),
        deliveryAddress: address.trim(),
        deliveryPhone: phone.trim(),
        notes: notes.trim(),
      });

      const payment = await api.processPayment({
        orderId: order.id,
        orderNumber: order.orderNumber,
        amount: order.totalAmount,
        method,
        paymentDetail: paymentDetail.trim() || method,
      });

      clearCart();
      refreshUnread();
      setReceipt({ order, payment });
      showToast(`Order ${order.orderNumber} placed & paid!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (receipt) {
    return (
      <div className="container page-section" style={{ maxWidth: 680 }}>
        <div className="card card-padded" style={{ textAlign: 'center', padding: 40 }}>
          <div style={{ width: 68, height: 68, borderRadius: '50%', background: 'var(--green-100)', color: 'var(--green-800)', display: 'grid', placeItems: 'center', margin: '0 auto 16px' }}>
            <CheckCircle2 size={36} />
          </div>
          <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: 8 }}>Order Confirmed!</h1>
          <p style={{ color: 'var(--ink-secondary)', marginBottom: 24 }}>
            Your order has been placed directly with the farmer, stock has been committed in InventoryService, and your payment receipt is ready.
          </p>

          <div style={{ textAlign: 'left', background: 'var(--surface-alt)', borderRadius: 16, padding: 20, marginBottom: 24, display: 'grid', gap: 10, fontSize: '0.9rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Order Number</span><strong>{receipt.order.orderNumber}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Transaction Ref</span><strong>{receipt.payment.transactionRef}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Payment Method</span><strong>{receipt.payment.method}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Payment Status</span><span className="pill pill-green">{receipt.payment.status}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed var(--border-strong)', paddingTop: 10 }}>
              <strong>Total Paid</strong>
              <strong style={{ fontSize: '1.15rem', color: 'var(--green-900)' }}>₹{Number(receipt.payment.amount).toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/orders" className="btn btn-primary btn-lg">Track Delivery Status <ArrowRight size={16} /></Link>
            <Link to="/marketplace" className="btn btn-outline btn-lg">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container page-section" style={{ textAlign: 'center', paddingTop: 80 }}>
        <div className="card card-padded" style={{ maxWidth: 500, margin: '0 auto', padding: 48 }}>
          <ShoppingCart size={42} color="var(--ink-muted)" style={{ margin: '0 auto 14px' }} />
          <h2 className="display-title" style={{ marginBottom: 8 }}>Your cart is empty</h2>
          <p style={{ color: 'var(--ink-muted)', marginBottom: 20 }}>Explore fresh rice, wheat, vegetables &amp; organic produce directly from farmers.</p>
          <Link to="/marketplace" className="btn btn-primary">Browse Marketplace</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container page-section">
      <h1 className="display-title" style={{ fontSize: '2.1rem', marginBottom: 24 }}>Shopping Cart &amp; Checkout</h1>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      <div className="grid-2" style={{ gap: 28, alignItems: 'start', gridTemplateColumns: '1.25fr 0.95fr' }}>
        <div className="card card-padded">
          <h3 style={{ marginBottom: 16 }}>Selected Produce ({items.length})</h3>
          <div style={{ display: 'grid', gap: 14 }}>
            {items.map((item) => (
              <div key={item.productId} style={{ display: 'flex', gap: 14, alignItems: 'center', paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
                <img
                  src={item.imageUrl || 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=200&q=60'}
                  alt={item.name}
                  style={{ width: 68, height: 68, borderRadius: 12, objectFit: 'cover' }}
                />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700 }}>{item.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-muted)' }}>{item.farmName || item.farmerName} • ₹{item.pricePerKg}/{item.unit}</div>
                </div>
                <div style={{ width: 92 }}>
                  <input
                    type="number"
                    min={1}
                    max={item.availableStockKg || 9999}
                    className="input"
                    style={{ padding: '7px 10px' }}
                    value={item.quantityKg}
                    onChange={(e) => updateQty(item.productId, e.target.value)}
                  />
                  <div style={{ fontSize: '0.68rem', textAlign: 'center', color: 'var(--ink-muted)' }}>kg</div>
                </div>
                <div style={{ width: 92, textAlign: 'right', fontWeight: 800, color: 'var(--green-900)' }}>
                  ₹{(item.pricePerKg * item.quantityKg).toLocaleString('en-IN')}
                </div>
                <button className="icon-btn" onClick={() => removeItem(item.productId)} title="Remove">
                  <Trash2 size={15} color="var(--red-600)" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <form className="card card-padded" onSubmit={handleCheckout} style={{ display: 'grid', gap: 16 }}>
          <h3>Delivery &amp; Payment</h3>

          {!user && (
            <div className="alert alert-warning">
              Please <Link to="/login" style={{ fontWeight: 700, textDecoration: 'underline' }}>sign in</Link> as a Retailer, Customer, or Wholesaler to complete your order.
            </div>
          )}

          <div className="field">
            <label>Delivery Address</label>
            <textarea
              className="textarea"
              required
              placeholder="Shop/Warehouse address, city, pincode"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Contact Phone</label>
            <input className="input" placeholder="+91-98xxxxxxxx" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>

          <div className="field">
            <label>Order Notes (Optional)</label>
            <input className="input" placeholder="Preferred packing / delivery slot" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          <div className="field">
            <label>Payment Method</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {METHODS.map(({ id, label, desc, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => setMethod(id)}
                  style={{
                    textAlign: 'left',
                    padding: 12,
                    borderRadius: 12,
                    border: `2px solid ${method === id ? 'var(--green-800)' : 'var(--border)'}`,
                    background: method === id ? 'var(--green-50)' : 'var(--surface)',
                    cursor: 'pointer',
                  }}
                >
                  <Icon size={16} color={method === id ? 'var(--green-900)' : 'var(--ink-muted)'} />
                  <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 4 }}>{label}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--ink-muted)' }}>{desc}</div>
                </button>
              ))}
            </div>
          </div>

          {method !== 'COD' && (
            <div className="field">
              <label>{method === 'UPI' ? 'UPI ID' : method === 'CARD' ? 'Card Last 4 / Reference' : 'Bank Name'}</label>
              <input className="input" value={paymentDetail} onChange={(e) => setPaymentDetail(e.target.value)} />
            </div>
          )}

          <div style={{ borderTop: '1px dashed var(--border-strong)', paddingTop: 14, display: 'grid', gap: 6, fontSize: '0.92rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><strong>₹{subtotal.toLocaleString('en-IN')}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Direct Farm Logistics</span><span className="pill pill-green">Free</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.15rem', marginTop: 6 }}>
              <strong>Payable Amount</strong>
              <strong style={{ color: 'var(--green-900)' }}>₹{subtotal.toLocaleString('en-IN')}</strong>
            </div>
          </div>

          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Reserving Stock & Processing...' : user ? `Place Order & Pay ₹${subtotal.toLocaleString('en-IN')}` : 'Sign In to Checkout'}
          </button>
        </form>
      </div>
    </div>
  );
}
