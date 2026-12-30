import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, MapPin, Sprout, Phone, Star } from 'lucide-react';
import { api } from '../api/client';

export default function FarmersDirectoryPage() {
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getFarmers().then(setFarmers).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <div className="container page-section">
      <div style={{ marginBottom: 28 }}>
        <h1 className="display-title" style={{ fontSize: '2.1rem', marginBottom: 6 }}>Verified Farmers Directory</h1>
        <p style={{ color: 'var(--ink-muted)' }}>
          Every farm profile is managed directly in FarmerService with organic certifications and transparent contact info.
        </p>
      </div>

      {loading ? (
        <div className="card card-padded">Loading farmers...</div>
      ) : (
        <div className="grid-2">
          {farmers.map((f) => (
            <div key={f.id} className="card card-padded" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <h2 style={{ fontSize: '1.25rem' }}>{f.farmName}</h2>
                    {f.verified && <span className="pill pill-green"><BadgeCheck size={12} /> Verified</span>}
                  </div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>{f.ownerName}</div>
                </div>
                <span className="pill pill-amber">{f.farmingPractice}</span>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--ink-secondary)', lineHeight: 1.55 }}>{f.bio}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={13} /> {f.location}{f.state ? `, ${f.state}` : ''}</span>
                {f.farmSizeAcres && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Sprout size={13} /> {f.farmSizeAcres} acres</span>}
                {f.phone && <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Phone size={13} /> {f.phone}</span>}
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Star size={13} fill="#f59e0b" color="#f59e0b" /> {Number(f.rating || 4.8).toFixed(1)}</span>
              </div>

              {f.certification && (
                <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--green-800)' }}>
                  Certification: {f.certification}
                </div>
              )}

              <div style={{ marginTop: 4 }}>
                <Link to={`/marketplace?q=${encodeURIComponent(f.ownerName.split(' ')[0])}`} className="btn btn-outline btn-sm">
                  View Listings
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
