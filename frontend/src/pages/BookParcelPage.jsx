import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOrigin] = useState('');
  const [destinationCity, setCity] = useState('');
  const [weightKg, setWeight] = useState('');
  const [serviceType, setService] = useState('standard');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  // derived during render, not stored in state
  const estimate = Number(weightKg) > 0 ? Math.round((50 + 20 * Number(weightKg)) * (serviceType === 'express' ? 1.5 : 1)) : 0;
  useEffect(() => {
    api('/hubs').then((d) => setHubs(d.hubs)).catch(() => setMessage('Unable to load hubs'));
  }, []);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setMessage('');
    try {
      const { parcel } = await api('/parcels', { method: 'POST', token, body: { originHubId, destinationCity, weightKg: Number(weightKg), serviceType } });
      setMessage(`Booked. Tracking ID: ${parcel.trackingId}`);
    } catch (err) { if (err.status === 401) logout(); else setMessage(err.message); }
    finally { setBusy(false); }
  }
  return (
    <form className="card center" onSubmit={submit}>
      <h1>Book parcel</h1>
      <select required value={originHubId} onChange={(e) => setOrigin(e.target.value)}>
        <option value="">Origin hub</option>
        {hubs.map((h) => <option key={h._id} value={h._id} disabled={!h.isOperational}>{h.name}{!h.isOperational && ' (closed)'}</option>)}
      </select>
      <input required placeholder="Destination city" value={destinationCity} onChange={(e) => setCity(e.target.value)} />
      <input required type="number" step="any" min="0.1" max="30" placeholder="Weight (kg)" value={weightKg} onChange={(e) => setWeight(e.target.value)} />
      <div className="choices">
        {['standard', 'express'].map((t) => (
          <label key={t} className={serviceType === t ? 'card selected' : 'card'}>
            <input type="radio" name="service" checked={serviceType === t} onChange={() => setService(t)} /> {t}
          </label>))}
      </div>
      <p className="estimate">Estimated charge: ₹{estimate}</p>
      <button disabled={busy}>{busy ? 'Booking…' : 'Book parcel'}</button>
      <p role="status">{message}</p>
    </form>
  );
}
