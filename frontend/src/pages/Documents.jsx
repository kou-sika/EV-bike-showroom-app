import { useEffect, useState } from 'react';
import { api, downloadPdf, inr } from '../api';
import { useAuth } from '../auth';

const NAMES = { quotation: 'Quotation', invoice: 'Tax invoice', accessories: 'Accessories bill' };

export default function Documents() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [f, setF] = useState({ doc_type: '', search: '' });
  const [msg, setMsg] = useState({ t: '', ok: true });
  const [edit, setEdit] = useState(null);
  const load = () => api('/documents?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v))).then(setRows).catch((e) => setMsg({ t: e.message, ok: false }));
  useEffect(() => { load(); }, [f]);

  const run = async (fn, ok) => { try { await fn(); if (ok) setMsg({ t: ok, ok: true }); load(); } catch (x) { setMsg({ t: x.message, ok: false }); } };

  const saveEdit = (e) => {
    e.preventDefault();
    run(async () => {
      await api(`/documents/${edit.id}`, { method: 'PUT', body: { customer_name: edit.customer_name, phone: edit.phone, address: edit.address || '' } });
      setEdit(null);
    }, 'Bill details updated.');
  };

  return (
    <>
      <h1>Bills and quotes</h1>
      <div className="filters">
        <input placeholder="Search name, phone or number" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        <select value={f.doc_type} onChange={(e) => setF({ ...f, doc_type: e.target.value })}><option value="">All documents</option>{Object.entries(NAMES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </div>
      {msg.t && <p className={msg.ok ? 'ok' : 'error'} role="alert">{msg.t}</p>}

      {edit && (
        <form className="card form-grid" onSubmit={saveEdit}>
          <h3 className="span-all">Edit customer details · {edit.number}</h3>
          <label>Customer name<input required value={edit.customer_name} onChange={(e) => setEdit({ ...edit, customer_name: e.target.value })} /></label>
          <label>Phone<input required value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></label>
          <label className="span-all">Address<input value={edit.address || ''} onChange={(e) => setEdit({ ...edit, address: e.target.value })} /></label>
          <div className="span-all"><button className="btn dark">Save changes</button>{' '}<button type="button" className="btn ghost" onClick={() => setEdit(null)}>Close</button></div>
        </form>)}

      <div className="card table-wrap"><table>
        <thead><tr><th>Number</th><th>Type</th><th>Date</th><th>Customer</th><th>Sold by</th><th>Total</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map((d) => (
          <tr key={d.id}><td><b>{d.number}</b></td><td>{NAMES[d.doc_type]}</td><td>{d.doc_date}</td><td>{d.customer_name}<br /><span className="muted small">{d.phone}</span></td>
            <td>{d.creator?.name}</td>
            <td>{inr(d.total)}</td><td><span className={`pill ${d.status}`}>{d.status}</span></td>
            <td className="nowrap">
              <button className="btn ghost" onClick={() => run(() => downloadPdf(d.id, d.number))}>PDF</button>{' '}
              {user.role === 'admin' && d.status !== 'cancelled' && <><button className="btn ghost" onClick={() => setEdit({ ...d })}>Edit</button>{' '}</>}
              {d.doc_type === 'quotation' && d.status === 'open' && <>
                <button className="btn dark" onClick={() => confirm('Make the final tax invoice? The vehicle will be marked sold.') && run(() => api(`/documents/${d.id}/convert`, { method: 'POST' }), 'Tax invoice created. Find it in the list.')}>Make invoice</button>{' '}
                <button className="btn ghost danger" onClick={() => run(() => api(`/documents/${d.id}/cancel`, { method: 'POST' }))}>Cancel</button></>}
            </td></tr>))}
          {!rows.length && <tr><td colSpan="8" className="muted">Nothing here yet.</td></tr>}</tbody></table></div>
    </>
  );
}