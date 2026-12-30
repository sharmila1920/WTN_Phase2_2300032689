import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Leaf, MapPin, Calendar, Star, ShoppingCart, Zap, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=900&q=80';

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [inventory, setInventory] = useState(null);
  const [qty, setQty] = useState(10);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const p = await api.getProduct(id);
        setProduct(p);
        setQty(Math.min(50, Math.max(1, Number(p.availableStockKg || 1))));
        api.getProductInventory(id).then(setInventory).catch(() => {});
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return <div className="container page-section">Loading harvest details...</div>;
  if (error || !product) {
    return (
      <div className="container page-section">
        <div className="alert alert-error">{error || 'Product not found'}</div>
        <Link to="/marketplace" className="btn btn-outline" style={{ marginTop: 16 }}>Back to Marketplace</Link>
      </div>
    );
  }

  const available = Number(inventory?.availableQuantityKg ?? product.availableStockKg ?? 0);
  const reserved = Number(inventory?.reservedQuantityKg ?? 0);
  const sold = Number(inventory?.soldQuantityKg ?? product.soldQuantityKg ?? 0);
  const totalPool = Math.max(1, available + reserved + sold);
  const lineTotal = qty * Number(product.pricePerKg);

  const handleAdd = (goCart = false) => {
    if (qty > available) {
      showToast(`Only ${available} kg available right now`, 'error');
      return;
    }
    addItem({ ...product, availableStockKg: available }, qty);
    showToast(`Added ${qty} kg of ${product.name} to cart`);
    if (goCart) navigate('/cart');
  };

  return (
    <div className="container page-section">
      <Link to="/marketplace" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--ink-secondary)', fontWeight: 600, marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Marketplace
      </Link>

      <div className="grid-2" style={{ gap: 32, alignItems: 'start' }}>
        <div className="card" style={{ overflow: 'hidden' }}>
          <img
            src={product.imageUrl || FALLBACK_IMG}
            alt={product.name}
            style={{ width: '100%', height: 420, objectFit: 'cover' }}
            onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
            <span className="pill pill-neutral">{product.categoryName}</span>
            {product.organic && <span className="pill pill-green"><Leaf size={12} /> Certified Organic</span>}
            <span className="pill pill-amber"><Star size={12} /> {Number(product.rating || 4.8).toFixed(1)}</span>
          </div>

          <h1 className="display-title" style={{ fontSize: '2.2rem', marginBottom: 10 }}>{product.name}</h1>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: '0.88rem', color: 'var(--ink-secondary)', marginBottom: 18 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={14} /> {product.origin}</span>
            {product.harvestDate && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Calendar size={14} /> Harvested: {product.harvestDate}</span>
            )}
          </div>

          <p style={{ color: 'var(--ink-secondary)', marginBottom: 22, lineHeight: 1.65 }}>
            {product.description || 'Fresh farm-direct produce harvested and packed cleanly for retail, wholesale, and home buyers.'}
          </p>

          <div className="card card-padded" style={{ background: 'var(--surface-tint)', borderColor: '#cce3cf', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 }}>
              <div>
                <span style={{ fontSize: '2.1rem', fontWeight: 800, color: 'var(--green-900)' }}>₹{Number(product.pricePerKg).toFixed(2)}</span>
                <span style={{ color: 'var(--ink-muted)', fontWeight: 600 }}> / {product.unit || 'kg'}</span>
              </div>
              <span className={`pill ${available <= 25 ? 'pill-amber' : 'pill-green'}`}>
                {available > 0 ? `${available} kg in stock` : 'Out of stock'}
              </span>
            </div>

            <div className="progress-track" style={{ marginBottom: 8 }}>
              <div className={`progress-fill ${available <= 25 ? 'low' : ''}`} style={{ width: `${Math.min(100, (available / totalPool) * 100)}%` }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--ink-muted)', marginBottom: 18 }}>
              <span>Available: {available} kg</span>
              <span>Reserved: {reserved} kg</span>
              <span>Sold: {sold} kg</span>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'end', marginBottom: 14 }}>
              <div className="field" style={{ width: 150 }}>
                <label>Quantity ({product.unit || 'kg'})</label>
                <input
                  type="number"
                  min={1}
                  max={available}
                  className="input"
                  value={qty}
                  onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                />
              </div>
              <div style={{ flex: 1, padding: '10px 14px', borderRadius: 12, background: '#fff', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', fontWeight: 700 }}>Estimated Total</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-900)' }}>₹{lineTotal.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }} disabled={available <= 0} onClick={() => handleAdd(true)}>
                <Zap size={17} /> Buy Now
              </button>
              <button className="btn btn-outline btn-lg" style={{ flex: 1 }} disabled={available <= 0} onClick={() => handleAdd(false)}>
                <ShoppingCart size={17} /> Add to Cart
              </button>
            </div>
          </div>

          <div className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--green-100)', color: 'var(--green-900)', display: 'grid', placeItems: 'center' }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>{product.farmName || product.farmerName}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
                Sold directly by <strong>{product.farmerName}</strong> • Zero intermediary commission
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
