import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Package, CreditCard, AlertTriangle, Truck, Sparkles } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ICON_MAP = {
  ORDER: Package,
  PAYMENT: CreditCard,
  INVENTORY: AlertTriangle,
  TRACKING: Truck,
  WELCOME: Sparkles,
};

export default function NotificationsPage() {
  const { user, refreshUnread } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await api.getMyNotifications();
      setItems(data || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user]);

  const markRead = async (id) => {
    await api.markNotificationRead(id);
    load();
    refreshUnread();
  };

  const markAll = async () => {
    await api.markAllNotificationsRead();
    showToast('All notifications marked read');
    load();
    refreshUnread();
  };

  return (
    <div className="container page-section" style={{ maxWidth: 820 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 className="display-title" style={{ fontSize: '2rem', marginBottom: 4 }}>Notifications Center</h1>
          <p style={{ color: 'var(--ink-muted)' }}>Event-driven alerts powered by Apache Kafka &amp; NotificationService</p>
        </div>
        {items.some((i) => !i.readFlag) && (
          <button className="btn btn-outline btn-sm" onClick={markAll}><CheckCheck size={15} /> Mark all read</button>
        )}
      </div>

      {loading ? (
        <div className="card card-padded">Loading alerts...</div>
      ) : items.length === 0 ? (
        <div className="card card-padded" style={{ textAlign: 'center', padding: 48 }}>
          <Bell size={38} color="var(--ink-muted)" style={{ margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--ink-muted)' }}>No notifications yet. Place an order or restock inventory to see live event alerts.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 12 }}>
          {items.map((n) => {
            const Icon = ICON_MAP[n.type] || Bell;
            return (
              <div
                key={n.id}
                className="card card-padded"
                style={{
                  display: 'flex',
                  gap: 14,
                  alignItems: 'flex-start',
                  background: n.readFlag ? 'var(--surface)' : 'var(--green-50)',
                  borderColor: n.readFlag ? 'var(--border)' : '#bbf7d0',
                }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 12, background: n.type === 'INVENTORY' ? 'var(--amber-100)' : 'var(--green-100)', color: n.type === 'INVENTORY' ? 'var(--amber-700)' : 'var(--green-900)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  <Icon size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <strong>{n.title}</strong>
                    <span className="pill pill-neutral">{n.source}</span>
                  </div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>{n.message}</p>
                  <div style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', marginTop: 6 }}>{new Date(n.createdAt).toLocaleString()}</div>
                </div>
                {!n.readFlag && (
                  <button className="btn btn-outline btn-sm" onClick={() => markRead(n.id)}>Read</button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
