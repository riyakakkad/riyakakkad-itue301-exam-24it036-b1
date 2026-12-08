import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
export default function AgentPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [id, setId] = useState('');
  const [status, setStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  async function submit(e) {
    e.preventDefault();
    try {
      const { parcel } = await api(`/parcels/${id.trim()}/status`, { method: 'PATCH', token, body: { status } });
      setMessage(`${parcel.trackingId} is now ${parcel.status}`);
    } catch (err) {
      if (err.status === 401) { logout(); navigate('/'); } else setMessage(err.message);
    }
  }
  return (
    <form className="card" onSubmit={submit}>
      <h1>Agent panel</h1>
      <p>Move a parcel one step: booked, in-transit, out-for-delivery, delivered.</p>
      <label>Parcel document ID (_id)<input required value={id} onChange={(e) => setId(e.target.value)} /></label>
      <label>New status
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>in-transit</option><option>out-for-delivery</option><option>delivered</option>
        </select>
      </label>
      <button>Update status</button>
      <p role="status">{message}</p>
    </form>
  );
}
