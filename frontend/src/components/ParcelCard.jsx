import { MapPin } from 'lucide-react';
const COLORS = { booked: '#1d4ed8', 'in-transit': '#c2410c', 'out-for-delivery': '#7e22ce', delivered: '#15803d', cancelled: '#6b7280' };
export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, cancelling }) {
  return (
    <article className="card">
      <span className="pill" style={{ background: COLORS[status] }}>{status}</span>
      {serviceType === 'express' && <span className="pill express">EXPRESS</span>}
      <h3>{trackingId}</h3>
      <p><MapPin size={16} /> {destinationCity}</p>
      <dl>
        <div><dt>Weight</dt><dd>{weightKg} kg</dd></div>
        <div><dt>Service</dt><dd>{serviceType}</dd></div>
        <div><dt>Charge</dt><dd>₹{charge}</dd></div>
      </dl>
      {status === 'booked' && <button className="danger" disabled={cancelling} onClick={() => onCancel(trackingId)}>{cancelling ? 'Cancelling…' : 'Cancel'}</button>}
    </article>
  );
}
