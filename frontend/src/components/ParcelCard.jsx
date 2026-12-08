import Icon from './Icon';

// Pure display component: receives everything via props, never calls the API
const STATUS_COLORS = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

const STEPS = [
  ['booked', 'Booked'],
  ['in-transit', 'In Transit'],
  ['out-for-delivery', 'Out For Delivery'],
  ['delivered', 'Delivered'],
];

const LABELS = { ...Object.fromEntries(STEPS), cancelled: 'Cancelled' };

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  const reached = STEPS.findIndex(([key]) => key === status);
  return (
    <div className="card parcel">
      <div className="parcel-head">
        <div>
          <span className="eyebrow">Tracking ID</span>
          <strong className="tracking">{trackingId}</strong>
        </div>
        <div className="parcel-tags">
          {serviceType === 'express' && <span className="tag"><Icon name="zap" size={12} />EXPRESS</span>}
          <span className={`pill ${status}`} title={STATUS_COLORS[status]}>{LABELS[status] || status}</span>
        </div>
      </div>
      <div className="facts">
        <div className="fact">
          <Icon name="pin" size={16} />
          <div><span>Destination</span><b>{destinationCity}</b></div>
        </div>
        <div className="fact">
          <Icon name="scale" size={16} />
          <div><span>Weight</span><b>{weightKg} kg</b></div>
        </div>
        <div className="fact">
          <Icon name="rupee" size={16} />
          <div><span>Charge</span><b>₹{charge}</b></div>
        </div>
        <div className="fact">
          <span className="dot" />
          <div><span>Service</span><b className="cap">{serviceType}</b></div>
        </div>
      </div>
      <ol className={`steps ${status === 'cancelled' ? 'is-cancelled' : ''}`}>
        {STEPS.map(([key, label], i) => (
          <li key={key} className={i <= reached ? 'done' : ''}>
            <span className="bar" />
            <span className="steplabel">{label}</span>
          </li>
        ))}
      </ol>
      {status === 'booked' && (
        <div className="parcel-actions">
          <button className="btn-outline-danger" onClick={() => onCancel(trackingId)}>
            <Icon name="cancel" size={16} />Cancel
          </button>
        </div>
      )}
    </div>
  );
}
