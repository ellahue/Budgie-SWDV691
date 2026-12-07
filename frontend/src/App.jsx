import { useState } from 'react';
import Login from './pages/Login';
import CreateAccount from './pages/CreateAccount';
import MyTrips from './pages/MyTrips';
import AddTrip from './pages/AddTrip';
import AllExpenses from './pages/AllExpenses';
import AddExpense from './pages/AddExpense';
import Dashboard from './pages/Dashboard';
import EditTrip from './pages/EditTrip';
import EditExpense from './pages/EditExpense';

function App() {
  const [page, setPage] = useState('login');
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [selectedExpenseId, setSelectedExpenseId] = useState(null);

  return (
    <div style={{ minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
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
        <Dashboard onBack={() => setPage('trips')} onAddExpense={() => setPage('addExpense')} onAllExpenses={() => setPage('expenses')} trip_id={selectedTripId} onEditTrip={() => setPage('edit')} />
      )}
      {page === 'expenses' && (
        <AllExpenses trip_id={selectedTripId} onBack={() => setPage('dashboard')} onAddExpense={() => setPage('addExpense')} onEditExpense={(expense_id) => {setSelectedExpenseId(expense_id); setPage('editExpense');}} />
      )}
      {page === 'addExpense' && (
        <AddExpense trip_id={selectedTripId} onBack={() => setPage('expenses')} onExpenseAdded={() => setPage('dashboard')} />
      )}
      {page === 'edit' && (
        <EditTrip trip_id={selectedTripId} onBack={() => setPage('dashboard')} onTripUpdated={() => setPage('dashboard')} />
      )}
      {page === 'editExpense' && (
        <EditExpense expense_id={selectedExpenseId} trip_id={selectedTripId} onBack={() => setPage('expenses')} onExpenseUpdated={() => setPage('expenses')} />
      )}
    </div>
  );
}

export default App;