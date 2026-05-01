import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { format, formatDistanceToNow } from 'date-fns';

export default function FoodDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.get(`/food/${id}`)
      .then(d => setFood(d.food))
      .catch(() => toast.error('Food not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await api.post(`/claims/${id}`, { message });
      toast.success('Claimed! The restaurant will confirm soon.');
      navigate('/my-claims');
    } catch (err) {
      toast.error(err.message || 'Could not claim this food');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) return <div className="loading-inline"><div className="spinner" /> Loading...</div>;
  if (!food) return <div className="empty-state"><span className="empty-icon">❌</span><h3>Not found</h3></div>;

  const isNGO = user?.role === 'ngo';
  const isAvailable = food.status === 'available';
  const expiryDate = new Date(food.expiryTime);
  const expired = expiryDate < new Date();

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <button className="btn btn-outline btn-sm" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 24, alignItems: 'start' }}>
        {/* Main Info */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700 }}>
              {food.foodName}
            </h1>
            <span className={`badge ${food.status === 'available' ? 'badge-green' : food.status === 'claimed' ? 'badge-orange' : 'badge-gray'}`}>
              {food.status}
            </span>
          </div>

          {food.description && (
            <p style={{ color: 'var(--text-secondary)', marginBottom: 20, lineHeight: 1.7 }}>
              {food.description}
            </p>
          )}

          <div className="divider" />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 20 }}>
            {[
              { label: 'Quantity', value: `${food.quantity} ${food.quantityUnit}` },
              { label: 'Food Type', value: food.foodType },
              { label: 'Location', value: food.location?.address },
              { label: 'Posted by', value: food.postedBy?.name },
              { label: 'Contact', value: food.postedBy?.phone || 'Not provided' },
              {
                label: 'Expires',
                value: expired ? '⚠️ Expired' : `${format(expiryDate, 'dd MMM yyyy, hh:mm a')} (${formatDistanceToNow(expiryDate, { addSuffix: true })})`,
                warn: expired
              },
            ].map((row, i) => (
              <div key={i}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>{row.label}</div>
                <div style={{ fontSize: 14, color: row.warn ? 'var(--danger)' : 'var(--text-primary)', fontWeight: 500 }}>
                  {row.value}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Claim Panel */}
        {isNGO && (
          <div className="card">
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Claim This Food</h2>

            {!isAvailable ? (
              <div style={{
                background: 'var(--bg-elevated)', borderRadius: 8, padding: 16,
                color: 'var(--text-secondary)', fontSize: 14, textAlign: 'center'
              }}>
                This food is no longer available
              </div>
            ) : expired ? (
              <div style={{
                background: 'var(--danger-dim)', borderRadius: 8, padding: 16,
                color: 'var(--danger)', fontSize: 14, textAlign: 'center'
              }}>
                This listing has expired
              </div>
            ) : (
              <>
                <div className="form-group">
                  <label className="form-label">Message to restaurant (optional)</label>
                  <textarea className="form-input" rows={3}
                    placeholder="Introduce your organization, when you'll pick up, etc."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    style={{ resize: 'vertical', minHeight: 80 }}
                  />
                </div>
                <button className="btn btn-primary btn-full btn-lg"
                  onClick={handleClaim} disabled={claiming}>
                  {claiming ? 'Claiming...' : '🤝 Claim Food'}
                </button>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 10, textAlign: 'center' }}>
                  The restaurant will confirm your claim
                </p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
