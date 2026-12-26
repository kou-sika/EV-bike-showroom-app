import { useEffect, useState } from 'react';
import { api, inr, TYPES, typeLabel, COLOURS, RANGES, SPEEDS, BATTERIES } from '../api';
import { brandsFor, modelsFor } from '../catalog';
import Pick from './Pick';
import { imageUrl } from '../imageUrl';

const empty = { type: 'scooter', brand: '', name: '', color: '', hsn: '8711', gst_rate: 5, selling_price: '', range_km: '', top_speed: '', battery: '', show_on_website: true };

export default function Models() {
  const [rows, setRows] = useState([]);
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState({ t: '', ok: true });
  const load = () => api('/models').then(setRows).catch((e) => setMsg({ t: e.message, ok: false }));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
  const pickType = (e) => setF({ ...f, type: e.target.value, brand: '', name: '', hsn: TYPES[e.target.value].hsn, gst_rate: TYPES[e.target.value].gst });

  const save = async (e) => {
    e.preventDefault(); setMsg({ t: '', ok: true });
    const fd = new FormData();
    Object.entries(f).forEach(([k, v]) => { if (v !== null && v !== '' && k !== 'image_url' && k !== 'image_path' && !['id', 'created_at', 'updated_at', 'in_stock', 'sold'].includes(k)) fd.append(k, v === true ? 1 : v === false ? 0 : v); });
    if (file) fd.append('image', file);
    try {
      await api(editId ? `/models/${editId}` : '/models', { method: 'POST', form: fd });
      setMsg({ t: editId ? 'Model updated.' : 'Model added.', ok: true });
      setF(empty); setEditId(null); setFile(null); e.target.reset(); load();
    } catch (x) { setMsg({ t: x.message, ok: false }); }
  };
  const remove = async (m) => {
    if (!confirm(`Delete ${m.brand} ${m.name} ${m.color || ''} and all its unsold stock?`)) return;
    try { await api(`/models/${m.id}`, { method: 'DELETE' }); load(); } catch (x) { setMsg({ t: x.message, ok: false }); }
  };

  return (
    <>
      <h1>Models and photos</h1>
      <p className="muted">One row for each model and colour. The photo you upload here shows on the website, in Available vehicles and on the bill screen.</p>
      <form className="card form-grid" onSubmit={save}>
        <label>Vehicle type<select value={f.type} onChange={pickType}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
        <Pick label="Brand" required options={brandsFor(f.type)} value={f.brand} onChange={(v) => setF({ ...f, brand: v, name: '' })} />
        <Pick label="Model name" required options={modelsFor(f.type, f.brand)} value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <Pick label="Colour" options={COLOURS} value={f.color} onChange={(v) => setF({ ...f, color: v })} />
        <label>Selling price before GST (₹)<input required type="number" min="0" value={f.selling_price} onChange={set('selling_price')} /></label>
        <label>GST %<input required type="number" step="0.01" value={f.gst_rate} onChange={set('gst_rate')} /></label>
        <label>HSN code<input required value={f.hsn} onChange={set('hsn')} /></label>
        <Pick label="Range" unit="km" type="number" options={RANGES} value={f.range_km} onChange={(v) => setF({ ...f, range_km: v })} />
        <Pick label="Top speed" unit="km/h" type="number" options={SPEEDS} value={f.top_speed} onChange={(v) => setF({ ...f, top_speed: v })} />
        <Pick label="Battery" options={BATTERIES} value={f.battery} onChange={(v) => setF({ ...f, battery: v })} />
        <label>Photo (JPG or PNG, up to 4 MB)<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></label>
        <label className="check"><input type="checkbox" checked={!!f.show_on_website} onChange={set('show_on_website')} /> Show on website</label>
        <div className="span-all">
          {msg.t && <p className={msg.ok ? 'ok' : 'error'} role="alert">{msg.t}</p>}
          <button className="btn dark">{editId ? 'Save changes' : 'Add model'}</button>{' '}
          {editId && <button type="button" className="btn ghost" onClick={() => { setEditId(null); setF(empty); }}>Cancel</button>}
          <p className="muted small">Confirm the HSN code and GST rate with your auditor before real billing.</p>
        </div>
      </form>
      <div className="card table-wrap"><table>
        <thead><tr><th>Photo</th><th>Model</th><th>Type</th><th>Price + GST</th><th>In stock</th><th>Website</th><th></th></tr></thead>
        <tbody>{rows.map((m) => (
          <tr key={m.id}>
            <td>{m.image_url ? <img className="thumb" src={imageUrl(m.image_url)} alt="" /> : <span className="muted small">No photo yet</span>}</td>
            <td><b>{m.brand} {m.name}</b><br /><span className="muted small">{m.color}</span></td>
            <td>{typeLabel(m.type)}</td>
            <td>{inr(m.selling_price * (1 + m.gst_rate / 100))}<br /><span className="muted small">GST {Number(m.gst_rate)}% · HSN {m.hsn}</span></td>
            <td>{m.in_stock} <span className="muted small">({m.sold} sold)</span></td>
            <td>{m.show_on_website ? 'Yes' : 'No'}</td>
            <td className="nowrap"><button className="btn ghost" onClick={() => { setEditId(m.id); setF({ ...empty, ...Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v ?? ''])) }); window.scrollTo(0, 0); }}>Edit</button>{' '}
              <button className="btn ghost danger" onClick={() => remove(m)}>Delete</button></td>
          </tr>))}
          {!rows.length && <tr><td colSpan="7" className="muted">No models yet. Add your first one above.</td></tr>}</tbody></table></div>
    </>
  );
}
