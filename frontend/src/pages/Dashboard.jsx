import { useEffect, useState } from 'react';
import { api, inr, typeLabel } from '../api';

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api('/dashboard').then(setD).catch((e) => setErr(e.message)); }, []);
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p>Loading…</p>;
  const cards = [
    ['Vehicles received', d.total], ['Sold', d.sold], ['Available now', d.available],
    ['Received this month', d.received_this_month], ['Received this month (cost)', inr(d.received_value_this_month)],
    ['Stock value (cost)', inr(d.stock_cost)], ['Stock value (selling)', inr(d.stock_selling)],
    ['Vehicle sales (before GST)', inr(d.vehicle_sales)], ['Accessories sales (before GST)', inr(d.accessories_sales)],
    ['Profit on vehicles', inr(d.profit)], ['GST collected', inr(d.gst_collected)],
    ['Open quotations', d.open_quotations], ['New test ride requests', d.new_test_rides],
  ];
  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">{cards.map(([k, v]) => <div className="card stat" key={k}><span className="muted">{k}</span><b>{v}</b></div>)}</div>
      <p className="muted small">Profit is the vehicle price before GST minus what you paid before GST. Rent, salaries and other costs are not included.</p>
      <h2>By vehicle type</h2>
      <div className="card table-wrap"><table>
        <thead><tr><th>Type</th><th>Received</th><th>Available</th><th>Sold</th><th>Stock cost</th></tr></thead>
        <tbody>{d.by_type.length ? d.by_type.map((r) => <tr key={r.type}><td>{typeLabel(r.type)}</td><td>{r.total}</td><td>{r.available}</td><td>{r.sold}</td><td>{inr(r.stock_cost)}</td></tr>)
          : <tr><td colSpan="5" className="muted">No stock yet. Add models, then add vehicles in Stock.</td></tr>}</tbody></table></div>
      <h2>By model and colour</h2>
      <div className="card table-wrap"><table>
        <thead><tr><th>Model</th><th>Type</th><th>Received</th><th>Available</th><th>Sold</th></tr></thead>
        <tbody>{d.by_model.map((r) => <tr key={r.model}><td>{r.model}</td><td>{typeLabel(r.type)}</td><td>{r.total}</td><td>{r.available}</td><td>{r.sold}</td></tr>)}</tbody></table></div>
    </>
  );
}