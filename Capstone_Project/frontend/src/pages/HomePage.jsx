import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShieldCheck, Truck, Sprout, BadgeCheck, MapPin } from 'lucide-react';
import { api } from '../api/client';
import ProductCard from '../components/ProductCard';

export default function HomePage() {
  const [query, setQuery] = useState('');
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.getCategories().then(setCategories).catch(() => {});
    api.getProducts({ sort: 'rating' }).then((d) => setProducts(d.slice(0, 8))).catch(() => {});
    api.getFarmers().then((d) => setFarmers(d.slice(0, 3))).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/marketplace${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  return (
    <div className="container">
      {/* Hero */}
      <section className="hero">
        <div>
          <div className="hero-eyebrow">
            <Sprout size={14} /> Direct-from-Farm Marketplace • Zero Middlemen
          </div>
          <h1>Fresh harvests traded directly from farmers to you.</h1>
          <p>
            Connect with verified organic farmers across India. Browse rice, wheat, vegetables,
            fruits &amp; spices with real-time stock, instant online payments, and live delivery tracking.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search organic rice, wheat, tomatoes, turmeric..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="btn btn-primary">
              <Search size={16} /> Search
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
            <Link to="/marketplace?organic=true" className="btn btn-amber btn-sm">
              Browse Organic Harvests
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-img-card">
            <img
              src="https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=900&q=80"
              alt="Organic Rice Harvest"
            />
            <div className="hero-img-caption">
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>Organic Rice</div>
                <div style={{ fontSize: '0.76rem', opacity: 0.85 }}>Kaveri Organic Farms • Thanjavur</div>
              </div>
              <span className="pill pill-amber">₹85/kg</span>
            </div>
          </div>

          <div className="hero-stat-card">
            <strong>7+1</strong>
            <span>Spring Boot Microservices + Gateway</span>
          </div>
          <div className="hero-stat-card">
            <strong>100%</strong>
            <span>Direct Farmer Payouts via UPI/Online</span>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: '44px 0 12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 16 }}>
          <div>
            <h2 className="display-title" style={{ fontSize: '1.75rem' }}>Shop by Harvest Category</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>Filter direct farm listings by crop type</p>
          </div>
          <Link to="/marketplace" style={{ color: 'var(--green-800)', fontWeight: 700, fontSize: '0.9rem' }}>
            View all produce →
          </Link>
        </div>

        <div className="chip-row">
          <Link to="/marketplace" className="chip active">All Crops</Link>
          {categories.map((cat) => (
            <Link key={cat.id} to={`/marketplace?category=${cat.slug}`} className="chip">
              {cat.name}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section style={{ padding: '32px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
          <div>
            <h2 className="display-title" style={{ fontSize: '1.75rem' }}>Featured Farm Listings</h2>
            <p style={{ color: 'var(--ink-muted)', fontSize: '0.92rem' }}>Live stock synced via InventoryService &amp; Kafka</p>
          </div>
          <Link to="/marketplace" className="btn btn-outline btn-sm">Explore Catalog</Link>
        </div>

        {products.length > 0 ? (
          <div className="grid-products">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <div className="card card-padded" style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
            Start the backend microservices to load live agricultural listings.
          </div>
        )}
      </section>

      {/* Value props */}
      <section className="grid-3" style={{ padding: '24px 0 36px' }}>
        {[
          { icon: ShieldCheck, title: 'Verified Direct Farmers', desc: 'NPOP & PGS organic certifications verified in FarmerService with transparent farm profiles.' },
          { icon: Sprout, title: 'Real-Time Stock Integrity', desc: 'Atomic stock reservation, low-stock Kafka alerts, and audit ledger powered by InventoryService.' },
          { icon: Truck, title: 'End-to-End Order Tracking', desc: 'Track every kilogram from Placed → Confirmed → Packed → Shipped → Out for Delivery → Delivered.' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card card-padded">
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--green-100)', color: 'var(--green-900)', display: 'grid', placeItems: 'center', marginBottom: 14 }}>
              <Icon size={22} />
            </div>
            <h3 style={{ fontSize: '1.05rem', marginBottom: 6 }}>{title}</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{desc}</p>
          </div>
        ))}
      </section>

      {/* Featured Farmers */}
      {farmers.length > 0 && (
        <section style={{ padding: '12px 0 48px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 18 }}>
            <h2 className="display-title" style={{ fontSize: '1.65rem' }}>Meet Our Verified Farmers</h2>
            <Link to="/farmers" style={{ color: 'var(--green-800)', fontWeight: 700, fontSize: '0.9rem' }}>All farmers →</Link>
          </div>
          <div className="grid-2">
            {farmers.map((f) => (
              <div key={f.id} className="card card-padded" style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <h3 style={{ fontSize: '1.1rem' }}>{f.farmName}</h3>
                    {f.verified && (
                      <span className="pill pill-green"><BadgeCheck size={12} /> Verified</span>
                    )}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 8 }}>
                    <MapPin size={13} /> {f.ownerName} • {f.location}{f.state ? `, ${f.state}` : ''}
                  </div>
                  <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)' }}>{f.bio}</p>
                </div>
                <span className="pill pill-amber">{f.farmingPractice}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
