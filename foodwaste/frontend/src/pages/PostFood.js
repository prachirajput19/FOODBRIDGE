import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../utils/api';

const FOOD_TYPES = ['veg', 'non-veg', 'both'];
const UNITS = ['kg', 'plates', 'boxes', 'litres', 'pieces'];

export default function PostFood() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    foodName: '',
    description: '',
    quantity: '',
    quantityUnit: 'kg',
    foodType: 'veg',
    expiryTime: '',
    location: { address: '' }
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'address') {
      setForm(p => ({ ...p, location: { ...p.location, address: value } }));
    } else {
      setForm(p => ({ ...p, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.foodName || !form.quantity || !form.expiryTime || !form.location.address) {
      return toast.error('Please fill all required fields');
    }

    const expiryDate = new Date(form.expiryTime);
    if (expiryDate <= new Date()) {
      return toast.error('Expiry time must be in the future');
    }

    setLoading(true);
    try {
      await api.post('/food', { ...form, quantity: Number(form.quantity) });
      toast.success('Food posted successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Failed to post food');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Post Food Listing</h1>
        <p className="page-subtitle">Share surplus food so it reaches those who need it</p>
      </div>

      <div style={{ maxWidth: 600 }}>
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Food Name *</label>
              <input className="form-input" name="foodName"
                placeholder="e.g. Dal Chawal, Biryani, Bread..."
                value={form.foodName} onChange={handleChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" name="description" rows={3}
                placeholder="Any allergens, freshness info, or notes..."
                value={form.description} onChange={handleChange}
                style={{ resize: 'vertical', minHeight: 80 }} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input className="form-input" type="number" name="quantity"
                  placeholder="e.g. 10" min="1"
                  value={form.quantity} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Unit</label>
                <select className="form-input" name="quantityUnit"
                  value={form.quantityUnit} onChange={handleChange}>
                  {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div className="form-group">
                <label className="form-label">Food Type *</label>
                <select className="form-input" name="foodType"
                  value={form.foodType} onChange={handleChange}>
                  {FOOD_TYPES.map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Expires At *</label>
                <input className="form-input" type="datetime-local" name="expiryTime"
                  value={form.expiryTime} onChange={handleChange}
                  min={new Date().toISOString().slice(0, 16)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Pickup Address *</label>
              <input className="form-input" name="address"
                placeholder="Street, area, city..."
                value={form.location.address} onChange={handleChange} />
            </div>

            <div className="divider" />

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="button" className="btn btn-outline"
                onClick={() => navigate('/dashboard')}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}
                disabled={loading}>
                {loading ? 'Posting...' : '🌱 Post Food Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
