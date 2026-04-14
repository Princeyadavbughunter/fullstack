import { useState, useEffect } from 'react';
import './App.css';

const API = 'http://localhost:8080/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || '');
  const [page, setPage] = useState(token ? 'dashboard' : 'login');

  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [regUser, setRegUser] = useState('');
  const [regPass, setRegPass] = useState('');
  const [message, setMessage] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);

  const [tables, setTables] = useState([]);
  const [myReservations, setMyReservations] = useState([]);
  const [allReservations, setAllReservations] = useState([]);
  const [pendingReservations, setPendingReservations] = useState([]);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState('');
  const [selectedTable, setSelectedTable] = useState('');

  const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

  useEffect(() => {
    if (token) {
      fetchTables();
      if (role === 'ADMIN') {
        fetchAllReservations();
        fetchPendingReservations();
      } else {
        fetchMyReservations();
      }
    }
  }, [token, role]);

  const fetchTables = async () => {
    const res = await fetch(`${API}/tables`, { headers });
    if (res.ok) setTables(await res.json());
  };

  const fetchMyReservations = async () => {
    const res = await fetch(`${API}/reservations/my`, { headers });
    if (res.ok) setMyReservations(await res.json());
  };

  const fetchAllReservations = async () => {
    const res = await fetch(`${API}/reservations/all`, { headers });
    if (res.ok) setAllReservations(await res.json());
  };

  const fetchPendingReservations = async () => {
    const res = await fetch(`${API}/reservations/pending`, { headers });
    if (res.ok) setPendingReservations(await res.json());
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: loginUser, password: loginPass })
    });
    const data = await res.json();
    if (res.ok) {
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);
      localStorage.setItem('role', data.role);
      setToken(data.token);
      setUsername(data.username);
      setRole(data.role);
      setPage('dashboard');
    } else {
      setMessage(data.message || 'Login failed');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage('');
    const res = await fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: regUser, password: regPass })
    });
    const data = await res.json();
    setMessage(data.message);
    if (res.ok) setPage('login');
  };

  const handleBook = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/reservations`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ customerName, phone, date, time, guests: parseInt(guests), tableId: parseInt(selectedTable) })
    });
    if (res.ok) {
      setCustomerName(''); setPhone(''); setDate(''); setTime(''); setGuests(''); setSelectedTable('');
      fetchTables();
      fetchMyReservations();
      setMessage('Reservation request sent! Waiting for admin approval.');
    } else {
      const data = await res.json();
      setMessage(data.message || 'Booking failed');
    }
  };

  const handleCancel = async (id) => {
    await fetch(`${API}/reservations/${id}`, { method: 'DELETE', headers });
    fetchTables();
    if (role === 'ADMIN') {
      fetchAllReservations();
      fetchPendingReservations();
    } else {
      fetchMyReservations();
    }
    setMessage('Reservation cancelled');
  };

  const handleConfirm = async (id) => {
    await fetch(`${API}/reservations/${id}/confirm`, { method: 'PUT', headers });
    fetchPendingReservations();
    fetchAllReservations();
    setMessage('Reservation confirmed!');
  };

  const handleReject = async (id) => {
    await fetch(`${API}/reservations/${id}/reject`, { method: 'PUT', headers });
    fetchTables();
    fetchPendingReservations();
    fetchAllReservations();
    setMessage('Reservation rejected');
  };

  const logout = () => {
    localStorage.clear();
    setToken(''); setUsername(''); setRole(''); setPage('login');
    setMessage('');
  };

  const getStatusClass = (status) => {
    if (status === 'CONFIRMED') return 'status-confirmed';
    if (status === 'REJECTED') return 'status-rejected';
    return 'status-pending';
  };

  // ---------- LOGIN PAGE ----------
  if (page === 'login') {
    const handleAdminLogin = async () => {
      setMessage('');
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin', password: 'admin' })
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('username', data.username);
        localStorage.setItem('role', data.role);
        setToken(data.token);
        setUsername(data.username);
        setRole(data.role);
        setPage('dashboard');
      }
    };

    return (
      <div className="App">
        <h1>Restaurant Table Reservation</h1>
        {message && <p className="msg">{message}</p>}

        {/* Admin Login Box */}
        <div className="admin-login-box" onClick={() => setShowAdminLogin(!showAdminLogin)}>
          <span>Admin Login</span>
          <span className="arrow">{showAdminLogin ? '▲' : '▼'}</span>
        </div>
        {showAdminLogin && (
          <div className="admin-panel">
            <p>Login as restaurant admin</p>
            <button onClick={handleAdminLogin} className="admin-btn">Login as Admin</button>
          </div>
        )}

        {/* User Login Box */}
        <div className="auth-box">
          <h2>User Login</h2>
          <form onSubmit={handleLogin}>
            <input placeholder="Username" value={loginUser} onChange={e => setLoginUser(e.target.value)} required />
            <input placeholder="Password" type="password" value={loginPass} onChange={e => setLoginPass(e.target.value)} required />
            <button type="submit">Login</button>
          </form>
          <p className="switch-link" onClick={() => { setPage('register'); setMessage(''); }}>
            Don't have an account? Register
          </p>
        </div>
      </div>
    );
  }

  // ---------- REGISTER PAGE ----------
  if (page === 'register') {
    return (
      <div className="App">
        <h1>Restaurant Table Reservation</h1>
        {message && <p className="msg">{message}</p>}
        <div className="auth-box">
          <h2>Register</h2>
          <form onSubmit={handleRegister}>
            <input placeholder="Username" value={regUser} onChange={e => setRegUser(e.target.value)} required />
            <input placeholder="Password" type="password" value={regPass} onChange={e => setRegPass(e.target.value)} required />
            <button type="submit">Register</button>
          </form>
          <p className="switch-link" onClick={() => { setPage('login'); setMessage(''); }}>
            Already have an account? Login
          </p>
        </div>
      </div>
    );
  }

  // ---------- ADMIN DASHBOARD ----------
  if (role === 'ADMIN') {
    return (
      <div className="App">
        <div className="header">
          <h1>Admin Dashboard</h1>
          <div className="user-info">
            <span className="role-badge admin-badge">ADMIN</span>
            <span>Welcome, {username}</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>

        {message && <p className="msg">{message}</p>}

        {/* Pending Requests */}
        <div className="section pending-section">
          <h2>Pending Approval ({pendingReservations.length})</h2>
          {pendingReservations.length === 0 ? (
            <p className="empty-msg">No pending requests</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Customer</th><th>Phone</th><th>Date</th><th>Time</th><th>Guests</th><th>Table</th><th>Booked By</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {pendingReservations.map(r => (
                  <tr key={r.id}>
                    <td>{r.customerName}</td>
                    <td>{r.phone}</td>
                    <td>{r.date}</td>
                    <td>{r.time}</td>
                    <td>{r.guests}</td>
                    <td>Table {r.table?.tableNumber}</td>
                    <td>{r.bookedBy}</td>
                    <td className="action-btns">
                      <button className="confirm-btn" onClick={() => handleConfirm(r.id)}>Confirm</button>
                      <button className="reject-btn" onClick={() => handleReject(r.id)}>Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* All Reservations */}
        <div className="section">
          <h2>All Reservations</h2>
          {allReservations.length === 0 ? (
            <p className="empty-msg">No reservations yet</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>Customer</th><th>Phone</th><th>Date</th><th>Time</th><th>Guests</th><th>Table</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {allReservations.map(r => (
                  <tr key={r.id}>
                    <td>{r.customerName}</td>
                    <td>{r.phone}</td>
                    <td>{r.date}</td>
                    <td>{r.time}</td>
                    <td>{r.guests}</td>
                    <td>Table {r.table?.tableNumber}</td>
                    <td><span className={getStatusClass(r.status)}>{r.status}</span></td>
                    <td><button className="cancel-btn" onClick={() => handleCancel(r.id)}>Cancel</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Tables Status */}
        <div className="section">
          <h2>All Tables</h2>
          <table className="table">
            <thead>
              <tr><th>Table No.</th><th>Capacity</th><th>Status</th></tr>
            </thead>
            <tbody>
              {tables.map(t => (
                <tr key={t.id}>
                  <td>{t.tableNumber}</td>
                  <td>{t.capacity} seats</td>
                  <td><span className={t.available ? 'status-free' : 'status-booked'}>{t.available ? 'Available' : 'Booked'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ---------- USER DASHBOARD ----------
  const availableTables = tables.filter(t => t.available);

  return (
    <div className="App">
      <div className="header">
        <h1>Restaurant Table Reservation</h1>
        <div className="user-info">
          <span className="role-badge user-badge">USER</span>
          <span>Welcome, {username}</span>
          <button onClick={logout} className="logout-btn">Logout</button>
        </div>
      </div>

      {message && <p className="msg">{message}</p>}

      {/* Book a Table */}
      <div className="section">
        <h2>Book a Table</h2>
        <form onSubmit={handleBook} className="form">
          <input placeholder="Customer Name" value={customerName} onChange={e => setCustomerName(e.target.value)} required />
          <input placeholder="Phone" value={phone} onChange={e => setPhone(e.target.value)} required />
          <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
          <input type="time" value={time} onChange={e => setTime(e.target.value)} required />
          <input type="number" placeholder="Guests" value={guests} onChange={e => setGuests(e.target.value)} min="1" required />
          <select value={selectedTable} onChange={e => setSelectedTable(e.target.value)} required>
            <option value="">Select Table</option>
            {availableTables.map(t => (
              <option key={t.id} value={t.id}>Table {t.tableNumber} (Seats: {t.capacity})</option>
            ))}
          </select>
          <button type="submit">Book Now</button>
        </form>
      </div>

      {/* My Reservations */}
      <div className="section">
        <h2>My Reservations</h2>
        {myReservations.length === 0 ? (
          <p className="empty-msg">No reservations yet</p>
        ) : (
          <table className="table">
            <thead>
              <tr><th>Customer</th><th>Phone</th><th>Date</th><th>Time</th><th>Guests</th><th>Table</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {myReservations.map(r => (
                <tr key={r.id}>
                  <td>{r.customerName}</td>
                  <td>{r.phone}</td>
                  <td>{r.date}</td>
                  <td>{r.time}</td>
                  <td>{r.guests}</td>
                  <td>Table {r.table?.tableNumber}</td>
                  <td><span className={getStatusClass(r.status)}>{r.status}</span></td>
                  <td><button className="cancel-btn" onClick={() => handleCancel(r.id)}>Cancel</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Tables */}
      <div className="section">
        <h2>Available Tables</h2>
        <table className="table">
          <thead>
            <tr><th>Table No.</th><th>Capacity</th><th>Status</th></tr>
          </thead>
          <tbody>
            {tables.map(t => (
              <tr key={t.id}>
                <td>{t.tableNumber}</td>
                <td>{t.capacity} seats</td>
                <td><span className={t.available ? 'status-free' : 'status-booked'}>{t.available ? 'Available' : 'Booked'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
