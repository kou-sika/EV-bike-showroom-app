import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const admin = user.role === 'admin';
  const links = [
    admin && ['dashboard', 'Dashboard'], admin && ['models', 'Models and photos'], admin && ['stock', 'Stock'],
    ['available', 'Available vehicles'], !admin && ['new', 'New bill or quote'], ['documents', 'Bills and quotes'],
        ['test-rides', 'Enquiries'], admin && ['settings', 'Shop and staff'],
  ].filter(Boolean);
  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">⚡ JK EV</div>
        <nav>{links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}</nav>
        <div className="side-foot">
          <div className="small">{user.name}<br /><span className="muted">{admin ? 'Admin' : 'Sales person'}</span></div>
          <NavLink to="/" className="small">View website</NavLink>
          <button className="btn ghost" onClick={async () => { await logout(); nav('/login'); }}>Log out</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}