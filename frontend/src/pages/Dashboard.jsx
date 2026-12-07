import { useState, useEffect } from 'react';
import { PieChart, Pie, Tooltip, ResponsiveContainer} from 'recharts';

function Dashboard({ trip_id, onBack, onEditTrip, onAddExpense, onAllExpenses }) {
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showWarning, setShowWarning] = useState(true);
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

  const chartData = trip?.category_breakdown?.map(cat => ({
    name: cat.category,
    value: parseFloat(cat.spent)
  })) || [];

  const isOverBudget = trip && trip.over_budget === true;
  const isApproaching = trip && trip.percent_used >= 85 && trip.percent_used < 100;

  const categoryWarnings = [];

  trip?.category_breakdown?.forEach(cat => {
  if (!cat.limit) return;
  const percent = (cat.spent / cat.limit) * 100;
  if (percent >= 100) {
      categoryWarnings.push({ message: `! ${cat.category} limit reached !`, type: 'over' });
  } else if (percent >= 85) {
      categoryWarnings.push({ message: `! approaching ${cat.category} limit of $${cat.limit} !`, type: 'approaching' });
  }
  });

  const hasWarning = isOverBudget || isApproaching || categoryWarnings.length > 0;
  const remainingStyle = {
    ...styles.remainingBox,
    borderColor: isOverBudget ? '#e53935' : isApproaching ? '#f9f182' : '#74e67b',
  };

  const remainingAmountStyle = {
    ...styles.remainingAmount,
    color: isOverBudget ? '#e53935' : isApproaching ? '#ffd621' : '#1fab28'
  };

  const COLORS = ['#4338CA', '#b028c8', '#073e48', '#2daf95', '#dd4e98', '#2b6af2'];

  if (loading) return <div style={styles.page}>Loading...</div>;
  if (!trip) return <div style={styles.page}>Trip not found</div>;

  return (
    <div style={styles.page}>
      <button onClick={onBack} style={styles.backButton}>←</button>
      <div style={styles.header}>
        <h1 style={styles.title}>{trip.trip_title}</h1>
        {isOverBudget && (
            <div style={styles.overBudgetText}>! over budget !</div>
        )}
        <button onClick={onEditTrip} style={styles.editLink}>Edit Trip</button>
      </div>

      <div style={remainingStyle}>
        <div style={styles.remainingLabel}>Remaining budget</div>
        <div style={remainingAmountStyle}>${trip.remaining}</div>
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
      {categoryWarnings.length > 0 && (
        <div style={styles.categoryWarnings}>
            {categoryWarnings.map((warning, i) => (
            <div key={i} style={{ ...styles.categoryWarning, color: warning.type === 'over' ? '#e53935' : '#ffd621' }}>{warning.message}</div>
            ))}
        </div>
      )}

      <h3 style={styles.sectionTitle}>Cost Breakdown</h3>
      {chartData.length > 0 ? (
      <div style={{ ...styles.chartContainer, width: '100%', height: 250 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
          <Pie
              data={chartData.map((entry, index) => ({
                ...entry,
                fill: COLORS[index % COLORS.length],
            }))}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          >
          </Pie>
          <Tooltip formatter={(value) => `$${Number(value).toFixed(2)}`} />
          </PieChart>
          </ResponsiveContainer>
      </div>
      ) : (
      <p style={styles.noExpenses}>No expenses yet</p>
      )}

      {showWarning && hasWarning && (
        <div style={styles.warningBox}>
            <p style={styles.warningText}>
            {isOverBudget ? 'You are over budget!' : 'Approaching budget limit'}
            </p>
            <button onClick={() => setShowWarning(false)} style={styles.okButton}>
            Okay
            </button>
        </div>
        )}

      <button onClick={onAddExpense} style={styles.primaryButton}>Add Expense</button>
      <button onClick={onAllExpenses} style={styles.secondaryButton}>All Expenses</button>
    </div>
  );
}

const styles = {
  page: {  background: '#f7fafd', padding: '20px', maxWidth: '480px', margin: '0 auto', position: 'relative' },
  backButton: { position: 'absolute', top: '16px', left: '16px', background: 'none', border: 'none', fontSize: '24px', cursor: 'pointer' },
  header: { textAlign: 'center', marginBottom: '16px' },
  title: { fontSize: '20px', margin: '8px 0' },
  editLink: { background: 'none', border: 'none', color: '#244f85', fontSize: '14px', cursor: 'pointer' },
  remainingBox: { background: "white", border: '1px solid #ddd', borderRadius: '10px', padding: '16px', textAlign: 'center', marginBottom: '12px' },
  remainingLabel: { color: "black", fontSize: '13px' },
  remainingAmount: { fontSize: '28px', fontWeight: '700' },
  statsRow: { display: 'flex', gap: '10px', marginBottom: '16px' },
  statBox: { background: 'white', flex: 1, border: '1px solid #ddd', borderRadius: '8px', padding: '12px', textAlign: 'center' },
  statLabel: { fontSize: '14px', color: "black" },
  statValue: { fontSize: '16px', fontWeight: '600' },
  primaryButton: { width: '100%', padding: '12px', background: '#96bff1', border: 'none', borderRadius: '10px', fontWeight: '600', marginBottom: '20px', cursor: 'pointer' },
  sectionTitle: { color: 'black', textAlign: 'center', fontSize: '16px', margin: '10px 0' },
  chartContainer: { width: '100%', height: 300, display: 'flex', justifyContent: 'center' },
  noExpenses: { textAlign: 'center', color: '#888', margin: '16px 0' },
  secondaryButton: { width: '100%', padding: '12px', background: 'white', border: '1px solid #ccc', borderRadius: '10px', marginBottom: '16px', cursor: 'pointer' },
  overBudgetText: { color: '#e53935', fontWeight: '700', fontSize: '14px', marginTop: '4px' },
  warningBox: { position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', background: '#fff3e0', border: '1px solid #ff9800', borderRadius: '10px', padding: '12px 20px', textAlign: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', zIndex: 100 },
  warningText: { margin: '0 0 8px', fontWeight: '600', color: '#ffd621' },
  okButton: { background: '#ff9800', color: 'white', border: 'none', padding: '6px 16px', borderRadius: '6px', cursor: 'pointer' },
  categoryWarnings: { marginBottom: '9px' },
  categoryWarning: { fontWeight: '700', fontSize: '14px', textAlign: 'center', margin: '4px 0' },
};

export default Dashboard;