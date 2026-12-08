import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import Icon from '../components/Icon';

const API = import.meta.env.VITE_API_URL;
const FILTERS = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
          // token expired/invalid -> log out and go to login
          logout();
          navigate('/');
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'load failed');
        setParcels(data.parcels || []);
      } catch (err) {
        setError('Unable to load your parcels. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((p) => p.trackingId === trackingId);
    try {
      const res = await fetch(`${API}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Cancel failed');
      // update just that parcel from the response
      setParcels((prev) => prev.map((p) => (p._id === data.parcel._id ? data.parcel : p)));
    } catch (err) {
      setError(err.message);
    }
  };

  // Status filter applied at render with .filter(), no new request
  const visible = filter === 'All' ? parcels : parcels.filter((p) => p.status === filter);

  const total = parcels.length;
  const delivered = parcels.filter((p) => p.status === 'delivered').length;
  const active = parcels.filter((p) => p.status !== 'delivered' && p.status !== 'cancelled').length;

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <span className="eyebrow">Customer portal</span>
          <h2>My Parcels</h2>
          <p className="muted">Track live shipment progress or cancel un-dispatched bookings.</p>
        </div>
        <Link to="/book" className="btn-primary"><Icon name="plus" size={17} />Book New Parcel</Link>
      </header>
      <div className="stats">
        <div className="stat"><span>Total Shipments</span><b>{total}</b></div>
        <div className="stat"><span>Active in Network</span><b>{active}</b></div>
        <div className="stat"><span>Delivered</span><b>{delivered}</b></div>
      </div>
      <div className="filterbar">
        <label><Icon name="filter" size={16} />Filter by status:</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} style={{ width: 'auto' }}>
          {FILTERS.map((f) => (
            <option key={f} value={f}>{f}</option>
          ))}
        </select>
        <span className="count">Showing {visible.length} of {total} parcels</span>
      </div>
      {loading && <p className="muted">Loading...</p>}
      {error && <p className="error"><Icon name="alert" size={15} />{error}</p>}
      {!loading && !error && visible.length === 0 && <p className="empty">No parcels found.</p>}
      <div className="parcel-grid">
        {visible.map((p) => (
          <ParcelCard
            key={p._id}
            trackingId={p.trackingId}
            destinationCity={p.destinationCity}
            weightKg={p.weightKg}
            serviceType={p.serviceType}
            status={p.status}
            charge={p.charge}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
