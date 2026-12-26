import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function TestRides() {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  const load = () => api('/test-rides').then(setRows).catch((e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  const mark = async (id, status) => {
    setErr('');
    try { await api(`/test-rides/${id}`, { method: 'PATCH', body: { status } }); load(); }
    catch (e) { setErr(`Could not change the status: ${e.message}`); }
  };
  const billLink = (r) => `/app/new?enquiry=${r.id}&name=${encodeURIComponent(r.name)}&phone=${encodeURIComponent(r.phone)}&model=${r.vehicle_model_id || ''}&payment=${r.payment || ''}`;
  const stock = (r) => (r.model ? (r.model.in_stock > 0 ? <span className="ok small">{r.model.in_stock} in stock</span> : <span className="error small">No stock</span>) : <span className="muted small">–</span>);
  return (
    <>
      <h1>Enquiries and test rides</h1>
      <p className="muted">These come from the website. Call the customer, then update the status. When they agree to buy and the bike is in stock, click Make bill. The enquiry is marked Sold when you save the invoice.</p>
      {err && <p className="error" role="alert">{err}</p>}
      <div className="card table-wrap"><table>
        <thead><tr><th>Date</th><th>Name</th><th>Phone</th><th>Wants</th><th>Vehicle</th><th>Stock</th><th>Payment</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id}>
            <td>{(r.created_at || '').slice(0, 10)}</td><td>{r.name}</td><td><a href={`tel:${r.phone}`}>{r.phone}</a></td>
            <td>{r.kind === 'enquiry' ? <b className="ok">Wants to buy</b> : 'Test ride'}{r.preferred_date ? <><br /><span className="muted small">on {r.preferred_date}</span></> : null}{r.note ? <><br /><span className="muted small">{r.note}</span></> : null}</td>
            <td>{r.model ? `${r.model.brand} ${r.model.name} ${r.model.color || ''}` : 'Any'}</td>
            <td>{stock(r)}</td>
            <td>{r.payment === 'emi' ? 'EMI' : r.payment === 'cash' ? 'Cash' : '–'}</td>
            <td><select value={r.status} onChange={(e) => mark(r.id, e.target.value)}>
              <option value="new">New</option><option value="contacted">Contacted</option><option value="done">Test ride done</option>
              <option value="sold">Sold</option><option value="lost">Not buying</option></select></td>
            <td className="nowrap">{r.status === 'sold' || r.status === 'lost' ? null
              : r.model && r.model.in_stock === 0 ? <span className="muted small">Add stock first</span>
              : <Link className="btn ghost" to={billLink(r)}>Make bill</Link>}</td></tr>))}
          {!rows.length && <tr><td colSpan="9" className="muted">Nothing yet.</td></tr>}</tbody></table></div>
    </>
  );
}
