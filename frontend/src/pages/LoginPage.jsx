import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api';
export default function LoginPage() {
  const [isNew, setIsNew] = useState(false);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  async function submit(e) {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      if (isNew) await api('/auth/register', { method: 'POST', body: form });
      const data = await api('/auth/login', { method: 'POST', body: form });
      login(data);
      navigate(data.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  const input = (key, type = 'text') => (
    <input aria-label={key} minLength={key === 'password' ? 6 : undefined} type={type} placeholder={key} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
  );
  return (
    <form className="card center" onSubmit={submit}>
      <strong>SwiftParcel</strong>
      <h1>{isNew ? 'Register' : 'Login'}</h1>
      {isNew && input('name')}
      {isNew && input('phone', 'tel')}
      {input('email', 'email')}
      {input('password', show ? 'text' : 'password')}
      <label className="check"><input type="checkbox" checked={show} onChange={() => setShow(!show)} /> Show password</label>
      <button disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Register' : 'Login'}</button>
      <button type="button" onClick={() => setIsNew(!isNew)}>{isNew ? 'I have an account' : 'Create account'}</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
