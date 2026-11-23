import { useState } from 'react';
import Login from './pages/Login';
import CreateAccount from './pages/CreateAccount';
import MyTrips from './pages/MyTrips';
import AddTrip from './pages/AddTrip';

function App() {
  const [page, setPage] = useState('login');

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {page === 'login' && (
        <Login onSwitchToCreate={() => setPage('create')} onLoginSuccess={() => setPage('trips')} />
      )}
      {page === 'create' && (
        <CreateAccount onSwitchToLogin={() => setPage('login')} onCreateSuccess={() => setPage('trips')} />
      )}
      {page === 'trips' && (
        <MyTrips onAddTrip={() => setPage('add')} />
      )}
      {page === 'add' && (
        <AddTrip onBack={() => setPage('trips')} onTripCreated={() => setPage('trips')} />
      )}
    </div>
  );
}

export default App;