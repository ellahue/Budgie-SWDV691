import { useState, useEffect } from 'react';

function EditTrip({ trip_id, onBack, onTripUpdated }) {
  const [tripTitle, setTripTitle] = useState('');
  const [totalBudget, setTotalBudget] = useState('');
  const [categoryLimits, setCategoryLimits] = useState([{ category: '', limit_amount: ''}]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const categories = ['Food', 'Shopping', 'Lodging', 'Transport', 'Activities', 'Other'];

useEffect(() => {
    const loadTrip = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/trips/${trip_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.ok) {
          const data = await res.json();
          setTripTitle(data.trip_title || '');
          setTotalBudget(data.total_budget || '');
          setCategoryLimits(data.category_limits?.length > 0
            ? data.category_limits
            : [{ category: '', limit_amount: '' }]
          );
        } else {
          setMessage('Could not load trip');
        }
      } catch (err) {
        setMessage('Could not connect to server');
      } finally {
        setLoading(false);
      }
    };

    if (trip_id) loadTrip();
  }, [trip_id, API_URL]);

  const addCategory = () => {
    setCategoryLimits([...categoryLimits, { category: '', limit_amount: ''}]);
  };

  const updateCategory = (index, field, value) => {
    const updated = [...categoryLimits];
    updated[index][field] = value;
    setCategoryLimits(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    const limits = categoryLimits
      .filter(l => l.category && l.limit_amount)
      .map(l => ({ category: l.category, limit_amount: parseFloat(l.limit_amount) }));

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_URL}/api/trips/${trip_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          trip_title: tripTitle,
          total_budget: parseFloat(totalBudget),
          category_limits: limits.length === 1 ? limits[0] : limits
        })
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Trip updated!');
        if (onTripUpdated) onTripUpdated();
      } else {
        setMessage(data.error || 'Could not create trip');
      }
    } catch (err) {
      setMessage('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <button onClick={onBack} style={styles.backButton}>←</button>
      <h2 style={styles.title}>Edit Trip</h2>

      <form onSubmit={handleSubmit}>
        <label style={styles.label}>Trip Title</label>
        <input type="text" placeholder="e.g., 2026 Fall Trip" value={tripTitle} onChange={(e) => setTripTitle(e.target.value)} required style={styles.input} />

        <label style={styles.label}>Total Budget</label>
        <div style={styles.amountWrap}>
          <span style={styles.dollar}>$</span>
          <input type="number" min="0" step="0.01" placeholder="0.00" value={totalBudget} onChange={(e) => setTotalBudget(e.target.value)} required style={{ ...styles.input, paddingLeft: '28px' }} />
        </div>

        <label style={styles.label}>Category Spending Limits</label>
        {categoryLimits.map((limit, index) => (
          <div key={index} style={styles.limitRow}>
            <select value={limit.category} onChange={(e) => updateCategory(index, 'category', e.target.value)} style={styles.categorySelect}>
              <option value="">Category</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
            <div style={styles.amountWrap}>
              <span style={styles.dollar}>$</span>
              <input type="number" min="0" step="0.01" placeholder="Limit" value={limit.limit_amount} onChange={(e) => updateCategory(index, 'limit_amount', e.target.value)} style={styles.limitInput} />
            </div>
          </div>
        ))}
        <button type="button" onClick={addCategory} style={styles.addCategory}>+ Add Category</button>
        <button type="submit" disabled={loading} style={styles.button}>{loading ? 'Updating...' : 'Update Trip'}</button>
      </form>

      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
}

const styles = {
  page: {  minHeight: '100dvh', background: '#f7fafd', padding: '24px', maxWidth: '480px', margin: '0 auto', position: 'relative' },
  backButton: { position: 'absolute', top: '20px', left: '24px', background: 'none', border: 'none', fontSize: '28px', cursor: 'pointer', lineHeight: '1' },
  title: { textAlign: 'center', fontSize: '20px', margin: '0 0 30px', fontWeight: '600', padding: '0 40px' },
  label: { textAlign: 'left', color: 'black', display: 'block', fontSize: '14px', marginBottom: '6px', fontWeight: '500' },
  input: { width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' },
  amountWrap: { position: 'relative', flex: 1, minWidth: 0 },
  dollar: { position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', fontWeight: '500' },
  limitRow: { display: 'flex', width: '100%', alignItems: 'center', marginBottom: '8px', gap: '6px' },
  categorySelect: { flex: 1, minWidth: 0, boxSizing: 'border-box', marginRight: '8px', padding: '12px', border: '1px solid #ccc', borderRadius: '8px', fontSize: '15px' },
  limitInput: { flex: 1, width: '100%', boxSizing: 'border-box', padding: '12px 12px 12px 18px', border: '1px solid #ccc', borderRadius: '8px', fontSize: '15px' },
  addCategory: { background: 'none', border: 'none', color: '#244f85', cursor: 'pointer', marginBottom: '20px', fontSize: '14px', display: 'block' },
  button: { width: '70%', padding: '14px', background: '#acd0ff', color: '#000000', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)', border: '1px solid #7eb8ff', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', alignSelf: 'center', marginTop: '10px', marginBottom: '20px' },
  message: { textAlign: 'center', marginTop: '16px' }
};

export default EditTrip;