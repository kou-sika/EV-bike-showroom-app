import { useEffect, useState } from 'react';
import { api } from '../api';
import PasswordInput from './PasswordInput';

export default function Settings() {
  const [s, setS] = useState(null);
  const [users, setUsers] = useState([]);
  const [u, setU] = useState({ name: '', email: '', password: '', role: 'sales', phone: '' });
  const [m1, setM1] = useState({ t: '', ok: true });
  const [m2, setM2] = useState({ t: '', ok: true });
  const loadUsers = () => api('/users').then(setUsers);
  useEffect(() => { api('/settings').then(setS); loadUsers(); }, []);
  if (!s) return <p>Loading…</p>;
  const set = (k) => (e) => setS({ ...s, [k]: e.target.value });

  const saveShop = async (e) => {
    e.preventDefault();
    try { setS(await api('/settings', { method: 'PUT', body: s })); setM1({ t: 'Shop details saved.', ok: true }); } catch (x) { setM1({ t: x.message, ok: false }); }
  };
  const addUser = async (e) => {
    e.preventDefault();
    try { await api('/users', { method: 'POST', body: u }); setU({ name: '', email: '', password: '', role: 'sales', phone: '' }); setM2({ t: 'Staff login added.', ok: true }); loadUsers(); } catch (x) { setM2({ t: x.message, ok: false }); }
  };
  const del = async (x) => { if (confirm(`Remove ${x.name}?`)) try { await api(`/users/${x.id}`, { method: 'DELETE' }); loadUsers(); } catch (y) { setM2({ t: y.message, ok: false }); } };

  return (
    <>
      <h1>Shop and staff</h1>
      <h2>Shop details</h2>
      <form className="card form-grid" onSubmit={saveShop}>
        <label>Showroom name<input required value={s.shop_name} onChange={set('shop_name')} /></label>
        <label>GSTIN<input value={s.gstin} onChange={set('gstin')} placeholder="15 characters" /></label>
        <label className="span-all">Address<input required value={s.address} onChange={set('address')} /></label>
        <label>Phone<input required value={s.phone} onChange={set('phone')} /></label>
        <label>Email<input value={s.email} onChange={set('email')} /></label>
        <label>State<input required value={s.state} onChange={set('state')} /></label>
        <label>Opening hours<input value={s.hours} onChange={set('hours')} /></label>
        <label className="span-all">Terms printed on bills<textarea rows="4" value={s.terms} onChange={set('terms')} /></label>
        <div className="span-all">{m1.t && <p className={m1.ok ? 'ok' : 'error'} role="alert">{m1.t}</p>}<button className="btn dark">Save shop details</button></div>
      </form>
      <h2>Staff logins</h2>
      <form className="card form-grid" onSubmit={addUser}>
        <label>Name<input required autoComplete="off" placeholder="Enter staff name" value={u.name} onChange={(e) => setU({ ...u, name: e.target.value })} /></label>
       <label>Email<input required type="email" autoComplete="off" placeholder="Enter staff email" value={u.email} onChange={(e) => setU({ ...u, email: e.target.value })} /></label>
       <label>Password (6 or more)<PasswordInput required minLength="6" autoComplete="new-password" placeholder="Enter password" value={u.password} onChange={(e) => setU({ ...u, password: e.target.value })} /></label>
        <label>Role<select value={u.role} onChange={(e) => setU({ ...u, role: e.target.value })}><option value="sales">Sales person</option><option value="admin">Admin</option></select></label>
        <div className="span-all">{m2.t && <p className={m2.ok ? 'ok' : 'error'} role="alert">{m2.t}</p>}<button className="btn dark">Add staff login</button></div>
      </form>
      <div className="card table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead>
        <tbody>{users.map((x) => <tr key={x.id}><td>{x.name}</td><td>{x.email}</td><td>{x.role === 'admin' ? 'Admin' : 'Sales person'}</td><td><button className="btn ghost danger" onClick={() => del(x)}>Remove</button></td></tr>)}</tbody></table></div>
    </>
  );
  
}