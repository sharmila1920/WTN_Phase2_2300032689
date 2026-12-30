import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Leaf, SlidersHorizontal } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function MarketplacePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [organic, setOrganic] = useState(searchParams.get('organic') === 'true');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await api.getProducts({
          q: q.trim() || undefined,
          category: category !== 'all' ? category : undefined,
          organic: organic ? true : undefined,
          maxPrice: maxPrice || undefined,
          sort,
        });
        setProducts(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [q, category, organic, maxPrice, sort]);

  const selectCategory = (slug) => {
    setCategory(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') next.delete('category');
    else next.set('category', slug);
    setSearchParams(next);
  };

  return (
    <div className="container page-section">
      <div style={{ marginBottom: 24 }}>
        <h1 className="display-title" style={{ fontSize: '2.1rem', marginBottom: 6 }}>Agricultural Marketplace</h1>
        <p style={{ color: 'var(--ink-muted)' }}>
          Search fresh produce directly from farmers. Filter by category, organic certification, and price.
        </p>
      </div>

      {/* Filters bar */}
      <div className="card card-padded" style={{ marginBottom: 24 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 14, alignItems: 'end' }}>
          <div className="field">
            <label>Search Crops, Origins or Farmers</label>
            <div style={{ position: 'relative' }}>
              <Search size={16} color="var(--ink-muted)" style={{ position: 'absolute', left: 12, top: 12 }} />
              <input
                className="input"
                style={{ paddingLeft: 38 }}
                placeholder="e.g. Organic rice, tomatoes, Thanjavur..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>

          <div className="field">
            <label>Max Price (₹/kg)</label>
            <input
              type="number"
              className="input"
              placeholder="Any price"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <div className="field">
            <label>Sort By</label>
            <select className="select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest Harvests</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>

          <button
            className={`btn ${organic ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setOrganic((v) => !v)}
            style={{ height: 42 }}
          >
            <Leaf size={16} /> Organic Only
          </button>
        </div>

        <div className="chip-row" style={{ marginTop: 16 }}>
          <button className={`chip ${category === 'all' ? 'active' : ''}`} onClick={() => selectCategory('all')}>
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={`chip ${category === c.slug ? 'active' : ''}`}
              onClick={() => selectCategory(c.slug)}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error" style={{ marginBottom: 20 }}>{error}</div>}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <SlidersHorizontal size={14} /> Showing <strong>{products.length}</strong> listings
        </span>
        {(q || organic || maxPrice || category !== 'all') && (
          <button
            className="btn btn-outline btn-sm"
            onClick={() => {
              setQ('');
              setCategory('all');
              setOrganic(false);
              setMaxPrice('');
              setSearchParams({});
            }}
          >
            Clear Filters
          </button>
        )}
      </div>

      {loading ? (
        <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>Loading fresh produce...</div>
      ) : products.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
          No products match your search criteria. Try broadening your filters.
        </div>
      ) : (
        <div className="grid-products">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
