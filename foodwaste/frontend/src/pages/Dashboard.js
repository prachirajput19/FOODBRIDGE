import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { format } from 'date-fns';

const statusColors = {
  available: 'badge-green',
  claimed: 'badge-orange',
  completed: 'badge-blue',
  expired: 'badge-gray',
  pending: 'badge-orange',
  accepted: 'badge-green',
  rejected: 'badge-red'
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({ foods: [], claims: [] });
  const [loading, setLoading] = useState(true);

  const isRestaurant = user?.role === 'restaurant';

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (isRestaurant) {
          const [foodRes, claimsRes] = await Promise.all([
            api.get('/food/my-posts'),
            api.get('/claims/incoming')
          ]);
          setData({ foods: foodRes.foods, claims: claimsRes.claims });
        } else {
          const [browseRes, claimsRes] = await Promise.all([
            api.get('/food?status=available'),
            api.get('/claims/my-claims')
          ]);
          setData({ foods: browseRes.foods, claims: claimsRes.claims });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isRestaurant]);

  const stats = isRestaurant
    ? [
        { label: 'Total Posts', value: data.foods.length, color: 'var(--accent)' },
        { label: 'Active Listings', value: data.foods.filter(f => f.status === 'available').length, color: 'var(--info)' },
        { label: 'Claimed', value: data.foods.filter(f => f.status === 'claimed').length, color: 'var(--warn)' },
        { label: 'Incoming Requests', value: data.claims.filter(c => c.status === 'pending').length, color: 'var(--danger)' },
      ]
    : [
        { label: 'Available Food', value: data.foods.length, color: 'var(--accent)' },
        { label: 'My Claims', value: data.claims.length, color: 'var(--info)' },
        { label: 'Accepted', value: data.claims.filter(c => c.status === 'accepted').length, color: 'var(--warn)' },
        { label: 'Completed', value: data.claims.filter(c => c.status === 'completed').length, color: 'var(--accent)' },
      ];

  if (loading) {
    return (
      <div className="loading-inline">
        <div className="spinner" />
        Loading dashboard...
      </div>
    );
  }

  const recentItems = isRestaurant ? data.foods.slice(0, 5) : data.claims.slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="page-subtitle">
              {isRestaurant
                ? 'Track your food donations and incoming requests'
                : 'Find available food near you'}
            </p>
          </div>
          {isRestaurant
            ? <button className="btn btn-primary" onClick={() => navigate('/post-food')}>＋ Post Food</button>
            : <button className="btn btn-primary" onClick={() => navigate('/browse')}>Browse Available</button>
          }
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((s, i) => (
          <div className="stat-card" key={i}>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 600 }}>
            {isRestaurant ? 'Your Recent Listings' : 'Your Recent Claims'}
          </h2>
          <button className="btn btn-outline btn-sm"
            onClick={() => navigate(isRestaurant ? '/incoming-claims' : '/my-claims')}>
            View all
          </button>
        </div>

        {recentItems.length === 0 ? (
          <div className="empty-state" style={{ padding: '32px 0' }}>
            <span className="empty-icon">
              {isRestaurant ? '🍽️' : '📭'}
            </span>
            <h3>{isRestaurant ? 'No listings yet' : 'No claims yet'}</h3>
            <p style={{ fontSize: 13 }}>
              {isRestaurant ? 'Post your first food listing' : 'Browse available food to claim'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {recentItems.map((item, i) => (
              <DashboardRow key={i} item={item} isRestaurant={isRestaurant} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function DashboardRow({ item, isRestaurant }) {
  const isFood = isRestaurant;
  const name = isFood ? item.foodName : item.food?.foodName;
  const status = item.status;
  const date = format(new Date(item.createdAt), 'dd MMM, hh:mm a');

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '10px 12px', borderRadius: 8, transition: 'background 0.15s'
    }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div>
        <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{date}</div>
      </div>
      <span className={`badge ${statusColors[status] || 'badge-gray'}`}>
        {status}
      </span>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
