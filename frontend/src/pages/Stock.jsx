import { useEffect, useState } from 'react';
import { api, inr, TYPES, typeLabel } from '../api';

const empty = { vehicle_model_id: '', chassis_no: '', motor_no: '', battery_no: '', purchase_price: '', received_on: new Date().toISOString().slice(0, 10) };

export default function Stock() {
  const [models, setModels] = useState([]);
  const [rows, setRows] = useState([]);
  const [f, setF] = useState(empty);
  const [filter, setFilter] = useState({ status: '', type: '', search: '' });
  const [editId, setEditId] = useState(null);
  const [msg, setMsg] = useState({ t: '', ok: true });
  const loadRows = () => api('/vehicles?' + new URLSearchParams(Object.entries(filter).filter(([, v]) => v))).then(setRows).catch((e) => setMsg({ t: e.message, ok: false }));
  useEffect(() => { api('/models').then(setModels); }, []);
  useEffect(() => { loadRows(); }, [filter]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = async (e) => {
    e.preventDefault();
    try {
      await api(editId ? `/vehicles/${editId}` : '/vehicles', { method: editId ? 'PUT' : 'POST', body: f });
      setMsg({ t: editId ? 'Vehicle updated.' : 'Vehicle added to stock.', ok: true });
      setF(editId ? empty : { ...empty, vehicle_model_id: f.vehicle_model_id, purchase_price: f.purchase_price }); setEditId(null); loadRows();
    } catch (x) { setMsg({ t: x.message, ok: false }); }
  };
  const remove = async (v) => {
    if (!confirm(`Delete chassis ${v.chassis_no}?`)) return;
    try { await api(`/vehicles/${v.id}`, { method: 'DELETE' }); loadRows(); } catch (x) { setMsg({ t: x.message, ok: false }); }
  };

  return (
    <>
      <h1>Stock</h1>
      <p className="muted">The In stock count on the Models page comes from the vehicles listed here. Add each vehicle that arrives by its chassis number. The same chassis number cannot be added twice.</p>
      <form className="card form-grid" onSubmit={add}>
        <label>Model and colour<select required value={f.vehicle_model_id} onChange={set('vehicle_model_id')}>
          <option value="">Choose…</option>
          {models.map((m) => <option key={m.id} value={m.id}>{m.brand} {m.name} {m.color} ({typeLabel(m.type)})</option>)}</select></label>
        <label>Chassis number<input required value={f.chassis_no} onChange={set('chassis_no')} /></label>
        <label>Motor number (optional)<input value={f.motor_no} onChange={set('motor_no')} /></label>
        <label>Battery number (optional)<input value={f.battery_no} onChange={set('battery_no')} /></label>
        <label>Purchase price before GST (₹)<input required type="number" min="0" value={f.purchase_price} onChange={set('purchase_price')} /></label>
        <label>Received on<input type="date" value={f.received_on} onChange={set('received_on')} /></label>
        <div className="span-all">{msg.t && <p className={msg.ok ? 'ok' : 'error'} role="alert">{msg.t}</p>}<button className="btn dark">{editId ? 'Save changes' : 'Add to stock'}</button>{' '}
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setF(empty); setMsg({ t: '', ok: true }); }}>Cancel</button>}</div>
      </form>
      <div className="filters">
        <input placeholder="Search chassis, motor or model" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} />
        <select value={filter.type} onChange={(e) => setFilter({ ...filter, type: e.target.value })}><option value="">All types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
        <select value={filter.status} onChange={(e) => setFilter({ ...filter, status: e.target.value })}><option value="">Available and sold</option><option value="available">Available</option><option value="sold">Sold</option></select>
      </div>
      <div className="card table-wrap"><table>
        <thead><tr><th>Model</th><th>Chassis</th><th>Motor</th><th>Battery</th><th>Cost</th><th>Profit</th><th>Status</th><th></th></tr></thead>
        <tbody>{rows.map((v) => (
          <tr key={v.id}><td>{v.model.brand} {v.model.name}<br /><span className="muted small">{v.model.color}</span></td><td>{v.chassis_no}</td><td>{v.motor_no || '–'}</td><td>{v.battery_no || '–'}</td>
            <td>{inr(v.purchase_price)}</td>
            <td>{v.status === 'sold' && v.profit !== undefined ? <span className={v.profit < 0 ? 'error' : 'ok'}>{inr(v.profit)}</span> : '–'}</td><td><span className={`pill ${v.status}`}>{v.status}</span></td>
            <td className="nowrap">{v.status === 'available' && <>
              <button className="btn ghost" onClick={() => { setEditId(v.id); setF({ vehicle_model_id: v.vehicle_model_id, chassis_no: v.chassis_no, motor_no: v.motor_no || '', battery_no: v.battery_no || '', purchase_price: v.purchase_price, received_on: (v.received_on || '').slice(0, 10) }); window.scrollTo(0, 0); }}>Edit</button>{' '}
              <button className="btn ghost danger" onClick={() => remove(v)}>Delete</button></>}</td></tr>))}
          {!rows.length && <tr><td colSpan="8" className="muted">No vehicles found.</td></tr>}</tbody></table></div>
    </>
  );
}