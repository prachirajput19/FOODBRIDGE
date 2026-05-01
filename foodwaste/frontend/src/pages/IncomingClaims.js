import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  pending:   { cls: 'badge-orange', label: '⏳ Pending' },
  accepted:  { cls: 'badge-green',  label: '✅ Accepted' },
  rejected:  { cls: 'badge-red',    label: '❌ Rejected' },
  completed: { cls: 'badge-blue',   label: '🎉 Completed' },
};

export default function IncomingClaims() {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  useEffect(() => {
    api.get('/claims/incoming')
      .then(d => setClaims(d.claims))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (claimId, status) => {
    setUpdating(claimId);
    try {
      const data = await api.patch(`/claims/${claimId}/status`, { status });
      setClaims(prev => prev.map(c => c._id === claimId ? data.claim : c));
      toast.success(`Claim ${status}`);
    } catch (err) {
      toast.error(err.message || 'Failed to update');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return <div className="loading-inline"><div className="spinner" /> Loading claims...</div>;

  const pending = claims.filter(c => c.status === 'pending');
  const others = claims.filter(c => c.status !== 'pending');

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Incoming Claims</h1>
        <p className="page-subtitle">{pending.length} pending request{pending.length !== 1 ? 's' : ''} waiting for your response</p>
      </div>

      {claims.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📬</span>
          <h3>No claims yet</h3>
          <p>When NGOs claim your food, they'll appear here</p>
        </div>
      ) : (
        <>
          {pending.length > 0 && (
            <>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Needs Response
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 28 }}>
                {pending.map(claim => (
                  <ClaimCard key={claim._id} claim={claim} onUpdate={updateStatus} updating={updating} />
                ))}
              </div>
            </>
          )}
          {others.length > 0 && (
            <>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Past Requests
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {others.map(claim => (
                  <ClaimCard key={claim._id} claim={claim} onUpdate={updateStatus} updating={updating} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

function ClaimCard({ claim, onUpdate, updating }) {
  const cfg = STATUS_CONFIG[claim.status] || STATUS_CONFIG.pending;
  const isPending = claim.status === 'pending';
  const isAccepted = claim.status === 'accepted';
  const isLoading = updating === claim._id;

  return (
    <div className="card card-sm">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
              {format(new Date(claim.createdAt), 'dd MMM yyyy, hh:mm a')}
            </span>
          </div>

          <div style={{ marginBottom: 8 }}>
            <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>Food: </span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              {claim.food?.foodName}
            </span>
            <span style={{ fontSize: 13, color: 'var(--text-muted)', marginLeft: 8 }}>
              ({claim.food?.quantity} {claim.food?.quantityUnit})
            </span>
          </div>

          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: claim.message ? 10 : 0 }}>
            <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              🤝 <strong style={{ color: 'var(--text-primary)' }}>{claim.claimedBy?.name}</strong>
            </span>
            {claim.claimedBy?.phone && (
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                📞 {claim.claimedBy.phone}
              </span>
            )}
            {claim.claimedBy?.address && (
              <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                📍 {claim.claimedBy.address}
              </span>
            )}
          </div>

          {claim.message && (
            <div style={{
              padding: '8px 12px',
              background: 'var(--bg-elevated)',
              borderRadius: 8,
              fontSize: 13,
              color: 'var(--text-secondary)',
              fontStyle: 'italic'
            }}>
              "{claim.message}"
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
          {isPending && (
            <>
              <button
                className="btn btn-primary btn-sm"
                onClick={() => onUpdate(claim._id, 'accepted')}
                disabled={isLoading}
              >
                {isLoading ? '...' : '✓ Accept'}
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => onUpdate(claim._id, 'rejected')}
                disabled={isLoading}
              >
                {isLoading ? '...' : '✕ Reject'}
              </button>
            </>
          )}
          {isAccepted && (
            <button
              className="btn btn-outline btn-sm"
              onClick={() => onUpdate(claim._id, 'completed')}
              disabled={isLoading}
            >
              {isLoading ? '...' : '🎉 Mark Done'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
