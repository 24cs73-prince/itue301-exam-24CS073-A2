import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (isRegister) {
        const res = await fetch(`${API}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Register failed');
      }
      // after register (or plain login), log in
      const res = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      login(data.token, data.customer);
      navigate(data.customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="auth">
      <aside className="auth-side">
        <span className="eyebrow light">Logistics portal</span>
        <h1>Parcels booked, tracked and delivered across the network.</h1>
        <p>Book from any hub, follow every step from booking to doorstep, and cancel while it is still un-dispatched.</p>
        <ul className="auth-points">
          <li><Icon name="check" size={16} />Live charge estimate while you book</li>
          <li><Icon name="check" size={16} />Four-step tracking on every parcel</li>
          <li><Icon name="check" size={16} />Standard and Express service</li>
        </ul>
      </aside>
      <main className="auth-main">
        <div className="auth-card">
          <span className="eyebrow">{isRegister ? 'Create account' : 'Customer portal'}</span>
          <h2>{isRegister ? 'Register' : 'Login'}</h2>
          <p className="muted">{isRegister ? 'Set up your account to start booking parcels.' : 'Sign in to book and track your parcels.'}</p>
          <form onSubmit={handleSubmit} className="form">
            {isRegister && (
              <>
                <label>Name</label>
                <div className="field"><Icon name="user" size={16} /><input value={name} onChange={(e) => setName(e.target.value)} required /></div>
              </>
            )}
            <label>Email</label>
            <div className="field"><Icon name="mail" size={16} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
            <label>Password</label>
            <div className="field"><Icon name="lock" size={16} /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /></div>
            {error && <p className="error"><Icon name="alert" size={15} />{error}</p>}
            <button type="submit" className="btn-primary wide">{isRegister ? 'Register & Login' : 'Login'}<Icon name="arrow" size={16} /></button>
          </form>
          <p className="switch">
            {isRegister ? 'Have an account?' : 'New here?'}{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setIsRegister(!isRegister); }}>
              {isRegister ? 'Login' : 'Register'}
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}
