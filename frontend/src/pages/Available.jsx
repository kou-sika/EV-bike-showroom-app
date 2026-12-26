import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, inr, TYPES, typeLabel } from '../api';
import { Placeholder } from './Landing';
import { imageUrl } from '../imageUrl';

export default function Available() {
  const [rows, setRows] = useState([]);
  const [type, setType] = useState('');
  const [search, setSearch] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => { api('/vehicles?status=available').then(setRows).catch((e) => setErr(e.message)); }, []);

  // group single vehicles into one card per model + colour
  const cards = useMemo(() => {
    const g = {};
    rows.filter((v) => (!type || v.model.type === type) && `${v.model.brand} ${v.model.name} ${v.model.color} ${v.chassis_no}`.toLowerCase().includes(search.toLowerCase()))
      .forEach((v) => { (g[v.model.id] ||= { model: v.model, list: [] }).list.push(v); });
    return Object.values(g);
  }, [rows, type, search]);

  return (
    <>
      <h1>Available vehicles</h1>
      <div className="filters">
        <input placeholder="Search model, colour or chassis" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
      </div>
      {err && <p className="error">{err}</p>}
      <div className="cards">
        {cards.map(({ model: m, list }) => (
          <article className="card vcard" key={m.id}>
            <div className="vphoto">{m.image_url ? <img src={imageUrl(m.image_url)} alt={`${m.brand} ${m.name} ${m.color}`} /> : <Placeholder type={m.type} />}</div>
            <h3>{m.brand} {m.name}</h3>
            <p className="muted">{m.color} · {typeLabel(m.type)}</p>
            <p className="price">{inr(Math.round(m.selling_price * (1 + m.gst_rate / 100)))} <span className="muted small">with GST</span></p>
            <p><b>{list.length}</b> left · {m.range_km ? `${m.range_km} km range` : ''}</p>
            <details><summary className="small">Chassis numbers</summary><ul className="small">{list.map((v) => <li key={v.id}>{v.chassis_no}</li>)}</ul></details>
            <Link className="btn dark" to={`/app/new?vehicle=${list[0].id}`}>Make bill or quote</Link>
          </article>))}
      </div>
      {!cards.length && !err && <p className="muted">No vehicles available. The admin can add stock in the Stock page.</p>}
    </>
  );
}
