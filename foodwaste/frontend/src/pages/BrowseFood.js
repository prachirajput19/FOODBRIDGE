import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { formatDistanceToNow } from 'date-fns';

const TYPE_COLORS = { veg: 'badge-green', 'non-veg': 'badge-red', both: 'badge-orange' };

export default function BrowseFood() {
  const [foods, setFoods] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ foodType: '', search: '' });
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/food?status=available')
      .then(d => { setFoods(d.foods); setFiltered(d.foods); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    let result = foods;
    if (filter.foodType) result = result.filter(f => f.foodType === filter.foodType);
    if (filter.search) {
      const q = filter.search.toLowerCase();
      result = result.filter(f =>
        f.foodName.toLowerCase().includes(q) ||
        f.location?.address?.toLowerCase().includes(q)
      );
    }
    setFiltered(result);
  }, [filter, foods]);

  if (loading) {
    return <div className="loading-inline"><div className="spinner" /> Loading available food...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 className="page-title">Available Food</h1>
            <p className="page-subtitle">{filtered.length} listings near you right now</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap' }}>
        <input
          className="form-input"
          style={{ maxWidth: 280 }}
          placeholder="  Search food or location..."
          value={filter.search}
          onChange={e => setFilter(p => ({ ...p, search: e.target.value }))}
        />
        <select className="form-input" style={{ maxWidth: 160 }}
          value={filter.foodType}
          onChange={e => setFilter(p => ({ ...p, foodType: e.target.value }))}>
          <option value="">All Types</option>
          <option value="veg">Veg</option>
          <option value="non-veg">Non-Veg</option>
          <option value="both">Both</option>
        </select>
        {(filter.foodType || filter.search) && (
          <button className="btn btn-outline btn-sm"
            onClick={() => setFilter({ foodType: '', search: '' })}>
            Clear filters
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🍽️</span>
          <h3>No food available right now</h3>
          <p>Check back soon — restaurants post regularly</p>
        </div>
      ) : (
        <div className="food-grid">
          {filtered.map(food => <FoodCard key={food._id} food={food} onClick={() => navigate(`/food/${food._id}`)} />)}
        </div>
      )}
    </div>
  );
}

function FoodCard({ food, onClick }) {
  const expiresIn = formatDistanceToNow(new Date(food.expiryTime), { addSuffix: true });
  const isExpiringSoon = new Date(food.expiryTime) - new Date() < 3 * 60 * 60 * 1000; // 3 hours

  return (
    <div className="food-card" onClick={onClick}>
      <div className="food-card-header">
        <div>
          <div className="food-card-name">{food.foodName}</div>
          <div style={{ marginTop: 4, fontSize: 12, color: 'var(--text-muted)' }}>
            by {food.postedBy?.name}
          </div>
        </div>
        <span className={`badge ${TYPE_COLORS[food.foodType]}`}>{food.foodType}</span>
      </div>

      <div className="food-card-body">
        <div className="food-card-meta">
          <span>📦 {food.quantity} {food.quantityUnit}</span>
          <span>📍 {food.location?.address}</span>
          <span style={{ color: isExpiringSoon ? 'var(--warn)' : 'var(--text-secondary)' }}>
            ⏱ Expires {expiresIn}
          </span>
          {food.description && (
            <span style={{ color: 'var(--text-muted)', fontSize: 12, marginTop: 2 }}>
              {food.description.slice(0, 80)}{food.description.length > 80 ? '...' : ''}
            </span>
          )}
        </div>
      </div>

      <div className="food-card-footer">
        <button className="btn btn-primary btn-sm" style={{ flex: 1 }}>
          View & Claim →
        </button>
      </div>
    </div>
  );
}
