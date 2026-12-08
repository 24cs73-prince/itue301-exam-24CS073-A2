import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const API = import.meta.env.VITE_API_URL;
const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadHubs = () => {
    fetch(`${API}/hubs`)
      .then((res) => res.json())
      .then((data) => setHubs(data.hubs || []))
      .catch(() => setError('Could not load hubs'));
  };

  useEffect(loadHubs, []);

  const toggleHub = async (id) => {
    setMessage('');
    setError('');
    try {
      const res = await fetch(`${API}/hubs/${id}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Toggle failed');
      setMessage(`Hub ${data.hub.name} is now ${data.hub.isOperational ? 'operational' : 'closed'}`);
      loadHubs();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Agent console</span>
          <h2>Agent Panel</h2>
          <p className="muted">Open or close hubs and move parcels forward through the network.</p>
        </div>
      </header>
      <h3 className="section">Hubs</h3>
      <div className="hub-grid">
        {hubs.map((h) => (
          <div key={h._id} className="card hub">
            <div className="hub-icon"><Icon name="warehouse" size={18} /></div>
            <div className="hub-body">
              <strong>{h.name}</strong>
              <span className="muted small">{h.city}, {h.pincode}</span>
            </div>
            <span className={`pill ${h.isOperational ? 'delivered' : 'cancelled'}`}>{h.isOperational ? 'Operational' : 'Closed'}</span>
            <button className="btn-outline" onClick={() => toggleHub(h._id)}><Icon name="power" size={15} />Toggle</button>
          </div>
        ))}
      </div>
      <h3 className="section">Move parcel status forward</h3>
      <StatusMover token={token} />
      {message && <p className="success"><Icon name="check" size={15} />{message}</p>}
      {error && <p className="error"><Icon name="alert" size={15} />{error}</p>}
    </div>
  );
}

function StatusMover({ token }) {
  const [id, setId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await fetch(`${API}/parcels/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Update failed');
      setMsg(`${data.parcel.trackingId} is now ${data.parcel.status}`);
    } catch (e2) {
      setErr(e2.message);
    }
  };

  return (
    <form onSubmit={submit} className="card form narrow">
      <label>Parcel ID</label>
      <input value={id} onChange={(e) => setId(e.target.value)} placeholder="MongoDB parcel _id" required />
      <label>Next status</label>
      <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
        {FLOW.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>
      <button type="submit" className="btn-primary">Update</button>
      {msg && <p className="success"><Icon name="check" size={15} />{msg}</p>}
      {err && <p className="error"><Icon name="alert" size={15} />{err}</p>}
    </form>
  );
}
