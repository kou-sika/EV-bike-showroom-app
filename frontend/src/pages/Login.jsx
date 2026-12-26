import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';
import PasswordInput from './PasswordInput';

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try { await login(f.email, f.password); nav('/app'); }
    catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <main className="login-wrap">
      <form className="card login" onSubmit={submit}>
        <h1>Staff login</h1>
        <p className="muted">For the admin and sales team of JK EV Bike Showroom.</p>
        {import.meta.env.DEV && (
          <div className="demo">
            <p><b>Demo logins</b> <span className="muted">(click to fill. Shown only while testing.)</span></p>
            <button type="button" onClick={() => setF({ email: 'admin@jk.com', password: 'admin123' })}><b>Admin</b> · admin@jk.com · admin123</button>
            <button type="button" onClick={() => setF({ email: 'sales@jk.com', password: 'sales123' })}><b>Sales person</b> · sales@jk.com · sales123</button>
          </div>)}
        <label>Email<input type="email" required autoComplete="off" placeholder="Enter your email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label>Password<PasswordInput required autoComplete="new-password" placeholder="Enter your password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn dark" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="muted small">Back to website</Link>
      </form>
    </main>
  );
}