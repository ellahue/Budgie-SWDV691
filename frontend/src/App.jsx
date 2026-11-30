import { useState } from 'react';
import Login from './pages/Login';
import CreateAccount from './pages/CreateAccount';
import MyTrips from './pages/MyTrips';
import AddTrip from './pages/AddTrip';
import AllExpenses from './pages/AllExpenses';
import AddExpense from './pages/AddExpense';
import Dashboard from './pages/Dashboard';

function App() {
  const [page, setPage] = useState('login');
  const [selectedTripId, setSelectedTripId] = useState(null);

  return (
    <div style={{ minHeight: '100vh', background: '#f7fafd', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {page === 'login' && (
        <Login onSwitchToCreate={() => setPage('create')} onLoginSuccess={() => setPage('trips')} />
      )}
      {page === 'create' && (
        <CreateAccount onSwitchToLogin={() => setPage('login')} onCreateSuccess={() => setPage('trips')} />
      )}
      {page === 'trips' && (
        <MyTrips onAddTrip={() => setPage('add')} onSelectTrip={(trip_id) => {setSelectedTripId(trip_id); setPage('dashboard');}}/>
      )}
      {page === 'add' && (
        <AddTrip onBack={() => setPage('trips')} onTripCreated={() => setPage('trips')} />
      )}
      {page === 'dashboard' && (
        <Dashboard onBack={() => setPage('trips')} onAddExpense={() => setPage('addExpense')} onAllExpenses={() => setPage('expenses')} trip_id={selectedTripId} />
      )}
      {page === 'expenses' && (
        <AllExpenses trip_id={selectedTripId} onBack={() => setPage('dashboard')} onAddExpense={() => setPage('addExpense')} />
      )}
      {page === 'addExpense' && (
        <AddExpense trip_id={selectedTripId} onBack={() => setPage('expenses')} onExpenseAdded={() => setPage('dashboard')} />
      )}
    </div>
  );
}

export default App;