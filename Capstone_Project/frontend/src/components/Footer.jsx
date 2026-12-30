import React from 'react';
import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 24, alignItems: 'center' }}>
        <div>
          <div className="brand" style={{ marginBottom: 6 }}>
            <div className="brand-mark" style={{ width: 30, height: 30, borderRadius: 9 }}>
              <Sprout size={16} />
            </div>
            <span style={{ fontSize: '1.05rem' }}>AgriDirect</span>
          </div>
          <p style={{ fontSize: '0.84rem', color: 'var(--ink-muted)', maxWidth: 420 }}>
            Direct farm-to-buyer agriculture marketplace powered by Spring Boot Microservices, API Gateway, JWT Security, MySQL &amp; Apache Kafka.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 20, fontSize: '0.86rem', fontWeight: 600, color: 'var(--ink-secondary)' }}>
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/farmers">Verified Farmers</Link>
          <Link to="/farmer/dashboard">Farmer Portal</Link>
        </div>
      </div>
    </footer>
  );
}
