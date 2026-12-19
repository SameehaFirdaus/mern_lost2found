import { useState, useEffect, useCallback } from 'react';
import './App.css';

const API = 'http://localhost:5000/api';
const BASE = 'http://localhost:5000';

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('l2f_user') || 'null');
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('l2f_token') || '');
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    regNumber: '',
    password: '',
    role: 'student',
  });

  const [tab, setTab] = useState('browse');
  const [items, setItems] = useState([]);
  const [matches, setMatches] = useState([]);
  const [logs, setLogs] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState('');
  const [msgType, setMsgType] = useState('error');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    type: 'lost',
    title: '',
    description: '',
    category: 'Electronics',
    location: '',
    date: new Date().toISOString().split('T')[0],
    contact: '',
    image: null,
  });

  const loadData = useCallback(async () => {
    try {
      const q = new URLSearchParams();
      if (filterType !== 'all') q.append('type', filterType);
      if (search.trim()) q.append('search', search.trim());

      const [iRes, mRes, lRes] = await Promise.all([
        fetch(`${API}/items?${q.toString()}`),
        fetch(`${API}/items/matches`),
        fetch(`${API}/items/activity`),
      ]);

      const [iData, mData, lData] = await Promise.all([
        iRes.json(),
        mRes.json(),
        lRes.json(),
      ]);

      setItems(Array.isArray(iData) ? iData : []);
      setMatches(Array.isArray(mData) ? mData : []);
      setLogs(Array.isArray(lData) ? lData : []);
    } catch {
      setMsgType('error');
      setMsg('Backend connection error. Check if server is running on port 5000.');
    }
  }, [filterType, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setMsg('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/auth/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsgType('error');
        setMsg(data.error || 'Authentication failed.');
        return;
      }
      localStorage.setItem('l2f_token', data.token);
      localStorage.setItem('l2f_user', JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      setMsgType('success');
      setMsg(`Signed in as ${data.user.name}.`);
      loadData();
    } catch {
      setMsgType('error');
      setMsg('Unable to reach auth server.');
    } finally {
      setSubmitting(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('l2f_token');
    localStorage.removeItem('l2f_user');
    setUser(null);
    setToken('');
    setMsg('');
  };

  const handleReport = async (e) => {
    e.preventDefault();
    setMsg('');
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, v);
      });

      const res = await fetch(`${API}/items`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        setMsgType('error');
        setMsg(data.error || 'Failed to submit report.');
        return;
      }

      setMsgType('success');
      setMsg('Report submitted. Check Smart Matches for potential hits.');
      setForm({
        type: 'lost',
        title: '',
        description: '',
        category: 'Electronics',
        location: '',
        date: new Date().toISOString().split('T')[0],
        contact: '',
        image: null,
      });
      setTab('browse');
      loadData();
    } catch {
      setMsgType('error');
      setMsg('Upload failed. Check backend logs.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = async (id) => {
    await fetch(`${API}/items/${id}/resolve`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadData();
  };

  const handleDelete = async (id) => {
    await fetch(`${API}/items/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    loadData();
  };

  const activeLostCount = items.filter((i) => i.type === 'lost' && i.status === 'active').length;
  const activeFoundCount = items.filter((i) => i.type === 'found' && i.status === 'active').length;
  const resolvedCount = items.filter((i) => i.status === 'resolved').length;

  if (!user) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="brand-pill">Campus Recovery System</div>
          <h1>Lost &amp; Found Smart Portal</h1>
          <p className="sub">Role-based access • Smart matching • Audit log</p>

          {msg && <div className={`alert ${msgType}`}>{msg}</div>}

          <form onSubmit={handleAuth} className="stack-form">
            {authMode === 'register' && (
              <div className="field">
                <label>Full Name</label>
                <input
                  placeholder="Enter full name"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                />
              </div>
            )}

            <div className="field">
              <label>Registration Number</label>
              <input
                placeholder="e.g. 160923733095 or ADMIN001"
                required
                value={authForm.regNumber}
                onChange={(e) => setAuthForm({ ...authForm, regNumber: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password"
                required
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
              />
            </div>

            {authMode === 'register' && (
              <div className="field">
                <label>Role</label>
                <select
                  value={authForm.role}
                  onChange={(e) => setAuthForm({ ...authForm, role: e.target.value })}
                >
                  <option value="student">Student</option>
                  <option value="admin">Admin / HOD</option>
                </select>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <button
            type="button"
            className="link-btn"
            onClick={() => {
              setMsg('');
              setAuthMode(authMode === 'login' ? 'register' : 'login');
            }}
          >
            {authMode === 'login' ? 'Need an account? Register here' : 'Already registered? Sign in'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="container">
        <header className="topbar">
          <div className="topbar-left">
            <div className="eyebrow">Lost &amp; Found Smart Portal</div>
            <h2>Campus Recovery Workspace</h2>
            <p className="meta-line">
              Signed in as <strong>{user.name}</strong>
              <span className="dot">•</span>
              <span>{user.regNumber}</span>
              <span className="role-chip">{user.role.toUpperCase()}</span>
            </p>
          </div>
          <button type="button" className="btn-outline" onClick={logout}>
            Logout
          </button>
        </header>

        <section className="stats-strip">
          <div className="stat-card">
            <span className="stat-label">Active Lost</span>
            <strong className="stat-value">{activeLostCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Active Found</span>
            <strong className="stat-value">{activeFoundCount}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Smart Matches</span>
            <strong className="stat-value accent">{matches.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Resolved</span>
            <strong className="stat-value">{resolvedCount}</strong>
          </div>
        </section>

        <nav className="tabs">
          <button
            type="button"
            className={tab === 'browse' ? 'active' : ''}
            onClick={() => setTab('browse')}
          >
            Listings ({items.length})
          </button>
          <button
            type="button"
            className={tab === 'report' ? 'active' : ''}
            onClick={() => setTab('report')}
          >
            + Report Item
          </button>
          <button
            type="button"
            className={tab === 'matches' ? 'active' : ''}
            onClick={() => setTab('matches')}
          >
            Smart Matches ({matches.length})
          </button>
          <button
            type="button"
            className={tab === 'activity' ? 'active' : ''}
            onClick={() => setTab('activity')}
          >
            Activity Log
          </button>
        </nav>

        {msg && <div className={`alert ${msgType}`}>{msg}</div>}

        {tab === 'browse' && (
          <div>
            <div className="filters">
              <input
                placeholder="Search by item name, location, or description..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <select value={filterType} onChange={(e) => setFilterType(e.target.value)}>
                <option value="all">All Reports</option>
                <option value="lost">Lost Only</option>
                <option value="found">Found Only</option>
              </select>
            </div>

            <div className="grid">
              {items.map((item) => (
                <article className={`card ${item.status}`} key={item._id}>
                  {item.image ? (
                    <img src={`${BASE}${item.image}`} alt={item.title} className="card-img" />
                  ) : (
                    <div className="card-img-placeholder">No Image Attached</div>
                  )}
                  <div className="card-body">
                    <div className="badges">
                      <span className={`badge ${item.type}`}>{item.type.toUpperCase()}</span>
                      <span className="badge cat">{item.category}</span>
                      {item.status === 'resolved' && <span className="badge done">RESOLVED</span>}
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <div className="card-meta">
                      <span>Location: {item.location}</span>
                      <span>Date: {item.date}</span>
                      <span>
                        By: {item.reporterName} ({item.reporterReg})
                      </span>
                      {item.contact && <span>Contact: {item.contact}</span>}
                    </div>

                    {(user.role === 'admin' || user.regNumber === item.reporterReg) && (
                      <div className="actions">
                        <button type="button" onClick={() => handleResolve(item._id)}>
                          {item.status === 'active' ? 'Mark Resolved' : 'Reopen'}
                        </button>
                        <button
                          type="button"
                          className="danger"
                          onClick={() => handleDelete(item._id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ))}
              {items.length === 0 && (
                <div className="empty">No items reported yet. Switch to "+ Report Item" to add one.</div>
              )}
            </div>
          </div>
        )}

        {tab === 'report' && (
          <form className="report-form" onSubmit={handleReport}>
            <div className="form-header">
              <h3>Report a Lost or Found Item</h3>
              <p>Add accurate details and an optional photo so matching can score it.</p>
            </div>

            <div className="row">
              <div className="field">
                <label>Report Type</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option value="lost">Lost Item</option>
                  <option value="found">Found Item</option>
                </select>
              </div>
              <div className="field">
                <label>Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  <option>Electronics</option>
                  <option>ID/Cards</option>
                  <option>Keys</option>
                  <option>Bag/Wallet</option>
                  <option>Books</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label>Item Name</label>
              <input
                placeholder="e.g. Black Leather Wallet, USB Drive"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Detailed Description</label>
              <textarea
                placeholder="Color, brand, stickers, serial marks, or contents..."
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="row">
              <div className="field">
                <label>Location</label>
                <input
                  placeholder="e.g. Central Library, Block B"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Date</label>
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                />
              </div>
            </div>

            <div className="row">
              <div className="field">
                <label>Contact Info (Optional)</label>
                <input
                  placeholder="Phone or college email"
                  value={form.contact}
                  onChange={(e) => setForm({ ...form, contact: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Item Photo (Optional)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setForm({ ...form, image: e.target.files[0] || null })}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        )}

        {tab === 'matches' && (
          <div className="matches">
            {matches.map((m, idx) => (
              <div className="match-card" key={idx}>
                <div className="match-top">
                  <span className="score">{m.confidence}% Match</span>
                  <span className="match-cat">{m.lost.category}</span>
                </div>
                <div className="match-pair">
                  <div>
                    <strong>LOST:</strong> {m.lost.title} <span>({m.lost.location})</span>
                  </div>
                  <div>
                    <strong>FOUND:</strong> {m.found.title} <span>({m.found.location})</span>
                  </div>
                </div>
                <small>Scored from category, location overlap, and description keywords.</small>
              </div>
            ))}
            {matches.length === 0 && (
              <div className="empty">
                No active matches yet. Report both a Lost and a matching Found item to see scores.
              </div>
            )}
          </div>
        )}

        {tab === 'activity' && (
          <div className="logs">
            {logs.map((l) => (
              <div className="log-row" key={l._id}>
                <div>
                  <span className="log-action">{l.action}</span>
                  <strong>{l.userReg}</strong> — {l.details}
                </div>
                <time>{new Date(l.createdAt).toLocaleString()}</time>
              </div>
            ))}
            {logs.length === 0 && <div className="empty">No activity logged yet.</div>}
          </div>
        )}
      </div>
    </div>
  );
}