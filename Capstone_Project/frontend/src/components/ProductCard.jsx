import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, MapPin, Star, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=800&q=80';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const stock = Number(product.availableStockKg || 0);
  const outOfStock = stock <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    addItem(product, 10 <= stock ? 10 : Math.max(1, stock));
    showToast(`Added ${product.name} to cart`);
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-img-wrap">
        <img
          src={product.imageUrl || FALLBACK_IMG}
          alt={product.name}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
        <div className="product-badges">
          {product.organic && (
            <span className="pill pill-green">
              <Leaf size={11} /> Organic
            </span>
          )}
          {outOfStock ? (
            <span className="pill pill-red">Sold Out</span>
          ) : stock <= 25 ? (
            <span className="pill pill-amber">Low Stock: {stock} kg</span>
          ) : null}
        </div>
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span style={{ fontWeight: 700, color: 'var(--green-800)' }}>{product.categoryName}</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, fontWeight: 700 }}>
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            {Number(product.rating || 4.7).toFixed(1)}
          </span>
        </div>

        <div className="product-title">{product.name}</div>

        <div className="product-farm">
          <MapPin size={13} color="var(--ink-muted)" />
          <span>{product.farmName || product.farmerName} • {product.origin || 'India'}</span>
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
          Available: <strong style={{ color: 'var(--ink)' }}>{stock} {product.unit || 'kg'}</strong>
        </div>

        <div className="product-footer">
          <div>
            <span className="price-tag">₹{Number(product.pricePerKg).toFixed(0)}</span>
            <span className="price-unit">/{product.unit || 'kg'}</span>
          </div>
          <button
            className="btn btn-primary btn-sm"
            disabled={outOfStock}
            onClick={handleAdd}
          >
            <ShoppingBag size={14} /> Add
          </button>
        </div>
      </div>
    </Link>
  );
}
