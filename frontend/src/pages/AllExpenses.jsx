import { useState, useEffect } from 'react';

function formatDate(dateString) {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString();
}

function AllExpenses({ trip_id, onBack, onAddExpense, onEditExpense }) {
  const [expenses, setExpenses] = useState([]);
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const load = async () => {
      try {
        const token = localStorage.getItem('token');
        const [expRes, tripRes] = await Promise.all([
          fetch(`${API_URL}/api/trips/${trip_id}/expenses`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_URL}/api/trips/${trip_id}`, { headers: { Authorization: `Bearer ${token}` } })
        ]);
        if (expRes.ok) setExpenses(await expRes.json());
        if (tripRes.ok) setTrip(await tripRes.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [trip_id, API_URL]);

  const handleDelete = async (expense_id) => {
    const expense = expenses.find(e => e.expense_id === expense_id);
    if (!window.confirm(`Are you sure you want to delete the expense: "${expense.title || expense.category}" on "${formatDate(expense.date)}" for "$${expense.amount}"?`)) return;
    try {
      const token = localStorage.getItem('token');
      await fetch(`${API_URL}/api/expenses/${expense_id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      setExpenses(expenses.filter(e => e.expense_id !== expense_id));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={styles.page}>Loading...</div>;

  return (
    <div style={styles.page}>
      <button onClick={onBack} style={styles.backButton}>←</button>
      <h1 style={styles.title}>All Expenses</h1>

      {trip && (
        <div style={styles.summary}>
          <div>{trip.trip_title} · Budget: ${trip.total_budget}</div>
          <div style={styles.totalSpent}>Total Spent: ${trip.total_spent}</div>
        </div>
      )}

      {expenses.map(exp => (
        <div key={exp.expense_id} style={styles.expenseCard}>
          <div style={styles.expHeader}>
              <span style={styles.expTitle}>{exp.title || exp.category}</span>
              <span style={styles.expAmount}>-${exp.amount}</span>
            </div>
            <div style={styles.expMeta}>
              <span>Category: {exp.category}</span>
              <span style={styles.expDate}>{formatDate(exp.date)}</span>
            </div>
            {exp.description && <div style={styles.expDesc}>{exp.description}</div>}
          <div style={styles.expActions}>
            <button onClick={() => onEditExpense(exp.expense_id)} style={styles.linkBtn}>Edit</button>
            <button onClick={() => handleDelete(exp.expense_id)} style={styles.linkBtn}>Delete</button>
          </div>
        </div>
      ))}

      <button onClick={onAddExpense} style={styles.addButton}>+Add Expense</button>
    </div>
  );
}

const styles = {
  page: {  minHeight: '100dvh', background: '#f7fafd', padding: '20px', maxWidth: '480px', margin: '0 auto', position: 'relative' },
  backButton: { position: 'absolute', top: '16px', left: '16px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' },
  title: { textAlign: 'center', fontSize: '20px', letterSpacing: '0.4px', margin: '10px 0 16px' },
  summary: { color: 'black', textAlign: 'center', marginBottom: '16px', fontSize: '14px' },
  totalSpent: { color: "#5a80fc", fontSize: '18px', fontWeight: '700', marginTop: '4px' },
  expenseCard: { border: "1px solid #ccc", background: '#ffffff', borderRadius: '8px', padding: '12px', marginBottom: '10px', position: 'relative', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)' },
  expHeader: { display: 'flex', justifyContent: 'space-between', fontWeight: '600', alignItems: 'center' },
  expTitle: { color: "#000000", fontSize: '16px' },
  expDate: { fontSize: '13px', color: '#666' },
  expMeta: { fontSize: '14px', color: '#555', marginTop: '4px', display: 'flex', justifyContent: 'space-between' },
  expDesc: { fontSize: '13px', color: '#777', marginTop: '2px' },
  expAmount: { color: "#5a80fc", fontWeight: '600' },
  expActions: { textAlign: 'right', marginTop: '8px' },
  linkBtn: { background: 'none', border: 'none', color: '#244f85', fontSize: '13px', cursor: 'pointer', marginLeft: '10px' },
  addButton: { width: '70%', padding: '14px', background: '#acd0ff', color: '#000000', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)', border: '1px solid #7eb8ff', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', alignSelf: 'center', marginTop: '10px', marginBottom: '20px' },
};

export default AllExpenses;