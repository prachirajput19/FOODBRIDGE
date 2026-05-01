import { useState, useEffect } from 'react';
import api from '../utils/api';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  pending:   { cls: 'badge-orange', label: '⏳ Pending' },
  accepted:  { cls: 'badge-green',  label: '✅ Accepted' },
  rejected:  { cls: 'badge-red',    label: '❌ Rejected' },
  completed: { cls: 'badge-blue',   label: '🎉 Completed' },
};

export default function MyClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    api.get('/claims/my-claims')
      .then(d => setClaims(d.claims))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const tabs = [
    { key: 'all', label: 'All', count: claims.length },
    { key: 'pending', label: 'Pending', count: claims.filter(c => c.status === 'pending').length },
    { key: 'accepted', label: 'Accepted', count: claims.filter(c => c.status === 'accepted').length },
    { key: 'completed', label: 'Completed', count: claims.filter(c => c.status === 'completed').length },
  ];

  const shown = activeTab === 'all' ? claims : claims.filter(c => c.status === activeTab);

  if (loading) return <div className="loading-inline"><div className="spinner" /> Loading claims...</div>;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Claims</h1>
        <p className="page-subtitle">Track the food you've requested</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
        {tabs.map(tab => (
          <button key={tab.key}
            className={`btn btn-sm ${activeTab === tab.key ? 'btn-primary' : 'btn-outline'}`}
            onClick={() => setActiveTab(tab.key)}>
            {tab.label}
            <span style={{
              background: activeTab === tab.key ? 'rgba(0,0,0,0.2)' : 'var(--bg-elevated)',
              borderRadius: 100,
              padding: '1px 7px',
              fontSize: 11
            }}>{tab.count}</span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📭</span>
          <h3>No claims here</h3>
          <p>Browse available food and claim what you need</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {shown.map(claim => <ClaimCard key={claim._id} claim={claim} />)}
        </div>
      )}
    </div>
  );
}

function ClaimCard({ claim }) {
  const food = claim.food;
  const cfg = STATUS_CONFIG[claim.status] || STATUS_CONFIG.pending;

  return (
    <div className="card card-sm">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 18 }}>🍽️</span>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>{food?.foodName || 'Food item'}</h3>
          </div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              📦 {food?.quantity} {food?.quantityUnit}
            </span>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              📍 {food?.location?.address}
            </span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Claimed {format(new Date(claim.createdAt), 'dd MMM, hh:mm a')}
            </span>
          </div>
          {claim.message && (
            <div style={{
              marginTop: 10, padding: '8px 12px',
              background: 'var(--bg-elevated)', borderRadius: 8,
              fontSize: 13, color: 'var(--text-secondary)', fontStyle: 'italic'
            }}>
              "{claim.message}"
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
          {claim.status === 'accepted' && (
            <div style={{ marginTop: 8, fontSize: 12, color: 'var(--accent)' }}>
              Contact restaurant to arrange pickup
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
