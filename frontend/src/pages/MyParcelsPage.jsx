import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { api } from '../api';
export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [busyId, setBusyId] = useState('');
  const handle = (err, message) => {
    if (err.status === 401) { logout(); navigate('/'); }
    else setError(message);
  };
  useEffect(() => {
    if (!token) return;
    api('/parcels/my', { token })
      .then((d) => setParcels(d.parcels))
      .catch((e) => handle(e, 'Unable to load your parcels. Please try again.'))
      .finally(() => setLoading(false));
  }, [token]);
  async function cancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    setBusyId(trackingId); setError('');
    try {
      const { parcel } = await api(`/parcels/${target._id}/cancel`, { method: 'PATCH', token });
      setParcels((list) => list.map((p) => (p._id === parcel._id ? parcel : p)));
    } catch (e) { handle(e, e.message); }
    finally { setBusyId(''); }
  }
  const visible = parcels.filter((p) => (filter === 'All' || p.status === filter) &&
    `${p.trackingId} ${p.destinationCity}`.toLowerCase().includes(search.trim().toLowerCase()));
  const count = (s) => parcels.filter((p) => p.status === s).length;
  return (
    <>
      <h1>My parcels</h1>
      <p>Track and manage your shipments.</p>
      <div className="stats">
        {[['Total', parcels.length], ['Booked', count('booked')], ['In transit', count('in-transit')], ['Delivered', count('delivered')]].map(([label, n]) => <div className="card" key={label}>{label}<b>{n}</b></div>)}
      </div>
      <div className="tools">
      <input aria-label="Search" placeholder="Search tracking ID or city" value={search} onChange={(e) => setSearch(e.target.value)} />
      <select value={filter} onChange={(e) => setFilter(e.target.value)}>
        {['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
      </select>
      </div>
      {loading && <div className="grid" aria-label="Loading parcels">{[1, 2, 3].map((n) => <div key={n} className="card skeleton" />)}</div>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && !visible.length && <p>No parcels to show.</p>}
      <div className="grid">{visible.map((p) => <ParcelCard key={p._id} {...p} onCancel={cancel} cancelling={busyId === p.trackingId} />)}</div>
    </>
  );
}
