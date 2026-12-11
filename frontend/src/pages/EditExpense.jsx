import { useState, useEffect } from 'react';

function EditExpense({ expense_id, trip_id, onBack, onExpenseUpdated }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
  const categories = ['Food', 'Lodging', 'Transport', 'Shopping', 'Activities', 'Other'];

  useEffect(() => {
    const loadExpense = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/trips/${trip_id}/expenses`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          const expenses = await res.json();
          const exp = expenses.find(e => e.expense_id === Number(expense_id));
          if (exp) {
            setAmount(exp.amount);
            setCategory(exp.category);
            setTitle(exp.title || '');
            setDate(exp.date ? exp.date.split('T')[0] : '');
            setDescription(exp.description || '');
          }
        }
      } catch (err) {
        setMessage('Could not load expense');
      } finally {
        setLoading(false);
      }
    };
    if (expense_id && trip_id) loadExpense();
  }, [expense_id, trip_id, API_URL]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/api/expenses/${expense_id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          category,
          title,
          description,
          date
        })
      });

      if (res.ok) {
        if (onExpenseUpdated) onExpenseUpdated();
      } else {
        const data = await res.json();
        setMessage(data.error || 'Could not update expense');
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
      <h2 style={styles.title}>Edit Expense</h2>

      <form onSubmit={handleSubmit}>
        <label style={styles.label}>Amount</label>
        <div style={styles.amountWrap}>
          <span style={styles.dollar}>$</span>
          <input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} required style={styles.budgetInput} />
        </div>

        <label style={styles.label}>Category</label>
        <select value={category} onChange={(e) => setCategory(e.target.value)} required style={styles.input}>
          <option value="">Select category</option>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>

        <label style={styles.label}>Title</label>
        <input type="text" placeholder="e.g., Dinner with mom" value={title} onChange={(e) => setTitle(e.target.value)} style={styles.input} />

        <label style={styles.label}>Date</label>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required style={styles.input} />

        <label style={styles.label}>Description (Optional)</label>
        <textarea placeholder="e.g., Dinner at Outback with mom..." value={description} onChange={(e) => setDescription(e.target.value)} style={{ ...styles.input, minHeight: '80px' }} />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Updating...' : 'Update'}
        </button>
      </form>

      {message && <p style={styles.message}>{message}</p>}
    </div>
  );
}

const styles = {
  page: {  background: '#f7fafd', padding: '20px', maxWidth: '480px', margin: '0 auto', position: 'relative' },
  backButton: { position: 'absolute', top: '16px', left: '16px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' },
  title: { textAlign: 'center', fontSize: '20px', margin: '10px 0 24px' },
  label: { textAlign: 'left', display: 'block', fontSize: '14px', marginBottom: '6px', fontWeight: '500' },
  input: { width: '100%', padding: '12px', marginBottom: '16px', border: '1px solid #ccc', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' },
  amountWrap: { position: 'relative' },
  dollar: { position: 'absolute', left: '12px', top: '12px', fontWeight: '600' },
  budgetInput: { width: '100%', padding: '12px 12px 12px 28px', marginBottom: '16px', border: '1px solid #ccc', borderRadius: '8px', fontSize: '15px', boxSizing: 'border-box' },
  button: { width: '70%', padding: '14px', background: '#acd0ff', color: '#000000', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)', border: '1px solid #7eb8ff', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', alignSelf: 'center', marginTop: '10px', marginBottom: '20px' },
  message: { textAlign: 'center', marginTop: '12px', color: 'red' }
};

export default EditExpense;