import { useState, useEffect } from 'react';

function getBudgetColors(percentUsed, remaining) {
  const isOver = remaining < 0 || percentUsed > 100;
  const isApproaching = !isOver && percentUsed >= 85;

  return {
    remaining: isOver ? '#f05754' : isApproaching ? '#c0d809' : '#3fb547',
    progressFill: isOver ? '#fb908f' : isApproaching ? '#d5ff87' : '#99ffa0',
  };
}

function MyTrips({ onAddTrip, onSelectTrip }) {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedTripId, setSelectedTripId] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/api/trips`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.ok) {
          const data = await response.json();
          setTrips(data);
        } else {
          setError('Could not load trips');
        }
      } catch (err) {
        setError('Could not connect to server');
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, [API_URL]);

  if (loading) return <div style={styles.page}>Loading...</div>;
  if (error) return <div style={styles.page}>{error}</div>;

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>My Trips</h1>

      <button onClick={onAddTrip} style={styles.addButton}>
        + Add New Trip
      </button>

      {trips.length === 0 ? (
        <p style={styles.empty}>No trips yet. Create your first trip!</p>
      ) : (
        trips.map(trip => {
          const colors = getBudgetColors(trip.percent_used, trip.remaining);
          return (
          <div
            key={trip.trip_id}
            style={styles.card}
            onClick={() => onSelectTrip(trip.trip_id)}
          >
            <div style={styles.cardHeader}>
              <span style={styles.tripTitle}>{trip.trip_title}</span>
              <span style={{...styles.remaining, color: colors.remaining}}>${trip.remaining} remaining</span>
            </div>
            <div style={styles.progressBar}>
              <div
                style={{...styles.progressFill,
                  width: `${Math.min(trip.percent_used, 100)}%`,
                  background: colors.progressFill
                }}
              />
            </div>
            <div style={styles.percent}>{trip.percent_used}%</div>
          </div>
        );
      })
      )}
    </div>
  );
}

const styles = {
  page: {  background: '#f7fafd', padding: '24px', maxWidth: '480px', margin: '0 auto' },
  title: { textAlign: 'center', fontSize: '20px', letterSpacing: '0.4px', fontWeight: '700', marginBottom: '20px', color: '#001b72' },
  addButton: { width: '70%', padding: '14px', background: '#acd0ff', color: '#000000', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)', border: '1px solid #7eb8ff', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', alignSelf: 'center', marginTop: '10px', marginBottom: '20px' },
  card: { background: 'white', border: '1px solid #ccc', borderRadius: '5px', padding: '16px', marginBottom: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', cursor: 'pointer'},
  cardHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px' },
  tripTitle: { color: 'black', fontWeight: '600', fontSize: '16px' },
  remaining: { fontWeight: '600', fontSize: '14px' },
  progressBar: { height: '6px', background: '#eee', borderRadius: '4px', overflow: 'hidden' },
  progressFill: { height: '100%' },
  percent: { textAlign: 'right', fontSize: '12px', color: '#333', marginTop: '4px' },
  empty: { textAlign: 'center', color: '#666', marginTop: '40px' }
};

export default MyTrips;