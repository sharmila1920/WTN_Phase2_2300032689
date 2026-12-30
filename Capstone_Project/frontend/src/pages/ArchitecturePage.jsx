import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, CheckCircle2, XCircle, Database, Radio, Shield, Layers, ArrowRight } from 'lucide-react';
import { api } from '../api/client';

const SERVICES_META = [
  { name: 'auth-service', port: 8081, db: 'agridirect_auth', role: 'JWT + BCrypt Auth, Roles, user-events' },
  { name: 'farmer-service', port: 8082, db: 'agridirect_farmer', role: 'Farmer Profiles, Verification, Sales Reports' },
  { name: 'product-service', port: 8083, db: 'agridirect_product', role: 'Categories, Search/Filter, Pricing, Listings' },
  { name: 'inventory-service', port: 8084, db: 'agridirect_inventory', role: 'Reserve/Commit/Release Stock, Low-Stock Alerts' },
  { name: 'order-service', port: 8085, db: 'agridirect_order', role: 'Orders, Compensating Rollback, Tracking Timeline' },
  { name: 'payment-service', port: 8086, db: 'agridirect_payment', role: 'UPI / Card / NetBanking / COD Receipts' },
  { name: 'notification-service', port: 8087, db: 'agridirect_notification', role: 'Kafka Consumer, Persistent User Alerts' },
];

const TOPICS = ['user-events', 'product-events', 'inventory-events', 'order-events', 'payment-events'];

const CASE_STUDY_STEPS = [
  { step: 1, title: 'Farmer Registers', desc: 'AuthService issues JWT & publishes UserRegisteredEvent to Kafka; FarmerService initializes profile.', link: '/register' },
  { step: 2, title: 'Farmer Lists 100 kg Organic Rice', desc: 'ProductService creates listing & InventoryService opens stock ledger at 100.00 kg.', link: '/farmer/dashboard' },
  { step: 3, title: 'Retailer Searches for Rice', desc: 'ProductService executes JPA Specification query filtering organic rice & live stock.', link: '/marketplace?category=rice&organic=true' },
  { step: 4, title: 'Retailer Orders 50 kg', desc: 'OrderService reserves 50 kg in InventoryService (100 → 50 kg) & emits ORDER_PLACED.', link: '/products/1' },
  { step: 5, title: 'Retailer Completes Payment', desc: 'PaymentService generates TXN-AGR receipt, OrderService confirms order & commits 50 kg sold.', link: '/cart' },
  { step: 6, title: 'Track Delivery Status', desc: 'Real-time 6-stage timeline: PLACED → CONFIRMED → PACKED → SHIPPED → OUT_FOR_DELIVERY → DELIVERED.', link: '/orders' },
];

export default function ArchitecturePage() {
  const [health, setHealth] = useState(null);
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    try {
      const res = await api.checkHealth();
      setHealth(res);
    } catch {
      setHealth({ gateway: 'DOWN', services: [] });
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    check();
  }, []);

  const statusOf = (name) => health?.services?.find((s) => s.name === name)?.status || 'UNKNOWN';

  return (
    <div className="container page-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 14, marginBottom: 24 }}>
        <div>
          <span className="pill pill-green" style={{ marginBottom: 8 }}>Microservices Architecture</span>
          <h1 className="display-title" style={{ fontSize: '2.1rem' }}>System Topology &amp; Live Health</h1>
          <p style={{ color: 'var(--ink-muted)' }}>Spring Cloud API Gateway + 7 Spring Boot Microservices + MySQL + Apache Kafka + Eureka</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={check} disabled={checking}>
          <RefreshCw size={14} /> {checking ? 'Probing...' : 'Ping All Services'}
        </button>
      </div>

      {/* Tier 1: Frontend + Gateway */}
      <div className="grid-2" style={{ marginBottom: 16 }}>
        <div className="arch-tier">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: 'var(--green-900)', marginBottom: 6 }}>
            <Layers size={18} /> React JS Frontend (Port 5173)
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>Dashboard • Forms • Search &amp; Filters • Cart • Recharts Analytics • Order Tracking Stepper</p>
        </div>
        <div className="arch-tier" style={{ borderColor: health?.gateway === 'UP' ? '#86efac' : undefined }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: 'var(--green-900)' }}>
              <Shield size={18} /> Spring Cloud API Gateway (Port 8080)
            </div>
            <span className={`pill ${health?.gateway === 'UP' ? 'pill-green' : 'pill-red'}`}>
              {health?.gateway || 'CHECKING'}
            </span>
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>Central Routing • CORS • JWT Bearer Validation • Propagates X-User-Id / Role / Email</p>
        </div>
      </div>

      {/* Tier 2: 7 Microservices */}
      <div className="arch-tier">
        <div style={{ fontWeight: 800, marginBottom: 14 }}>Spring Boot 3.2.5 Microservices</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {SERVICES_META.map((svc) => {
            const st = statusOf(svc.name);
            return (
              <div key={svc.name} className={`arch-node ${st === 'UP' ? 'up' : st === 'DOWN' ? 'down' : ''}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: '0.94rem' }}>{svc.name}</strong>
                  {st === 'UP' ? (
                    <span className="pill pill-green"><CheckCircle2 size={11} /> UP :{svc.port}</span>
                  ) : st === 'DOWN' ? (
                    <span className="pill pill-red"><XCircle size={11} /> DOWN :{svc.port}</span>
                  ) : (
                    <span className="pill pill-neutral">:{svc.port}</span>
                  )}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{svc.role}</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                  <Database size={11} /> DB: {svc.db}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tier 3: Kafka + DB */}
      <div className="grid-2" style={{ marginBottom: 32 }}>
        <div className="arch-tier">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 10 }}>
            <Radio size={18} color="var(--amber-600)" /> Apache Kafka Event Bus (Port 9092)
          </div>
          <div className="chip-row">
            {TOPICS.map((t) => <span key={t} className="pill pill-amber">{t}</span>)}
          </div>
        </div>
        <div className="arch-tier">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 10 }}>
            <Database size={18} color="var(--green-800)" /> Database-per-Service Pattern
          </div>
          <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            Dedicated MySQL 8 schemas (<code>mysql</code> profile) + zero-setup embedded H2 (<code>local</code> profile) so all 7 services run cleanly anywhere.
          </p>
        </div>
      </div>

      {/* Case study walkthrough */}
      <div className="card card-padded">
        <h2 className="display-title" style={{ fontSize: '1.65rem', marginBottom: 6 }}>Case Study Walkthrough: Organic Rice Scenario</h2>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 18 }}>
          Click through every step live during your project demonstration &amp; viva:
        </p>
        <div className="grid-3">
          {CASE_STUDY_STEPS.map((s) => (
            <Link key={s.step} to={s.link} className="arch-node" style={{ transition: 'all 0.16s ease' }}>
              <span className="pill pill-green" style={{ width: 'fit-content' }}>Step {s.step}</span>
              <strong style={{ marginTop: 4 }}>{s.title}</strong>
              <p style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', flex: 1 }}>{s.desc}</p>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--green-800)', display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 6 }}>
                Open Step <ArrowRight size={13} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
