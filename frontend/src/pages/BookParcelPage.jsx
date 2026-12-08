import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`${API}/hubs`)
      .then((res) => res.json())
      .then((data) => setHubs(data.hubs || []))
      .catch(() => setError('Could not load hubs'));
  }, []);

  // Live estimate derived during render (no separate state)
  const weight = parseFloat(weightKg);
  const estimated = !isNaN(weight) && weight > 0
    ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await fetch(`${API}/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: weight, serviceType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Booking failed');
      setMessage(`Booked! Tracking ID: ${data.parcel.trackingId} (charge Rs ${data.parcel.charge})`);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Customer portal</span>
          <h2>Book a Parcel</h2>
          <p className="muted">Pick an origin hub, tell us where it is going and see the charge before you book.</p>
        </div>
      </header>
      <div className="book-grid">
        <form onSubmit={handleSubmit} className="card form">
          <label>Origin Hub</label>
          <select value={originHubId} onChange={(e) => setOriginHubId(e.target.value)} required>
            <option value="">-- select hub --</option>
            {hubs.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name} ({h.city}){h.isOperational ? '' : ' - not operational'}
              </option>
            ))}
          </select>
          <label>Destination City</label>
          <input value={destinationCity} onChange={(e) => setDestinationCity(e.target.value)} required />
          <div className="two">
            <div>
              <label>Weight (kg)</label>
              <input type="number" step="0.1" min="0.1" max="30" value={weightKg} onChange={(e) => setWeightKg(e.target.value)} required />
            </div>
            <div>
              <label>Service Type</label>
              <select value={serviceType} onChange={(e) => setServiceType(e.target.value)}>
                <option value="standard">Standard</option>
                <option value="express">Express</option>
              </select>
            </div>
          </div>
          {error && <p className="error"><Icon name="alert" size={15} />{error}</p>}
          {message && <p className="success"><Icon name="check" size={15} />{message}</p>}
          <button type="submit" className="btn-primary">Book</button>
        </form>
        <aside className="card estimate">
          <span className="eyebrow">Live estimate</span>
          {estimated !== null ? (
            <p className="estimate-value">Estimated charge: Rs {estimated}</p>
          ) : (
            <p className="estimate-empty">Enter a weight to see the charge.</p>
          )}
          <p className="muted small">Express service costs 1.5x the standard rate.</p>
        </aside>
      </div>
    </div>
  );
}
