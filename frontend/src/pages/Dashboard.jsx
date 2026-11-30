import { useState, useEffect } from 'react';

function Dashboard({ trip_id, onBack, onEditTrip, onAddExpense, onAllExpenses }) {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`${API_URL}/api/trips/${trip_id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) setTrip(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [trip_id, API_URL]);

  if (loading) return <div style={styles.page}>Loading...</div>;
  if (!trip) return <div style={styles.page}>Trip not found</div>;

  return (
    <div style={styles.page}>
      <button onClick={onBack} style={styles.backButton}>←</button>
      <div style={styles.header}>
        <h1 style={styles.title}>{trip.trip_title}</h1>
        <button onClick={onEditTrip} style={styles.editLink}>Edit Trip</button>
      </div>

      <div style={styles.remainingBox}>
        <div style={styles.remainingLabel}>Remaining budget</div>
        <div style={styles.remainingAmount}>${trip.remaining}</div>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.statBox}>
          <div style={styles.statLabel}>Spent</div>
          <div style={styles.statValue}>${trip.total_spent}</div>
        </div>
        <div style={styles.statBox}>
          <div style={styles.statLabel}>Budget</div>
          <div style={styles.statValue}>${trip.total_budget}</div>
        </div>
      </div>

      <button onClick={onAddExpense} style={styles.primaryButton}>Add Expense</button>

      <h3 style={styles.sectionTitle}>Cost Breakdown</h3>
      <div style={styles.piePlaceholder}>
        {/* Simple placeholder – replace with a real chart later */}
        <div style={styles.pieCircle}>Pie Chart</div>
      </div>

      <button onClick={onAllExpenses} style={styles.secondaryButton}>All Expenses</button>
    </div>
  );
}

const styles = {
  page: { padding: '20px', maxWidth: '480px', margin: '0 auto', position: 'relative' },
  backButton: { position: 'absolute', top: '16px', left: '16px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' },
  header: { textAlign: 'center', marginBottom: '16px' },
  title: { fontSize: '20px', margin: '8px 0' },
  editLink: { background: 'none', border: 'none', color: '#244f85', fontSize: '14px', cursor: 'pointer' },
  remainingBox: { border: '1px solid #ddd', borderRadius: '10px', padding: '16px', textAlign: 'center', marginBottom: '12px' },
  remainingLabel: { fontSize: '13px', color: '#666' },
  remainingAmount: { fontSize: '28px', fontWeight: '700', color: '#244f85' },
  statsRow: { display: 'flex', gap: '10px', marginBottom: '16px' },
  statBox: { flex: 1, border: '1px solid #ddd', borderRadius: '8px', padding: '12px', textAlign: 'center' },
  statLabel: { fontSize: '12px', color: '#666' },
  statValue: { fontSize: '16px', fontWeight: '600' },
  primaryButton: { width: '100%', padding: '12px', background: '#96bff1', border: 'none', borderRadius: '10px', fontWeight: '600', marginBottom: '20px', cursor: 'pointer' },
  sectionTitle: { textAlign: 'center', fontSize: '16px', margin: '10px 0' },
  piePlaceholder: { display: 'flex', justifyContent: 'center', margin: '16px 0' },
  pieCircle: { width: '140px', height: '140px', borderRadius: '50%', background: '#e0e0e0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#666' },
  secondaryButton: { width: '100%', padding: '12px', background: 'white', border: '1px solid #ccc', borderRadius: '10px', marginBottom: '16px', cursor: 'pointer' },
};

export default Dashboard;