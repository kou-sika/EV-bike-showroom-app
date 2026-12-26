import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api, downloadPdf, inr } from '../api';
import { Placeholder } from './Landing';

const KINDS = [['invoice', 'Tax invoice'], ['quotation', 'Quotation'], ['accessories', 'Accessories bill']];
const ACCESSORIES = ['Helmet', 'Charger', 'Spare battery'];
const blank = { customer_name: '', phone: '', address: '', customer_gstin: '', vehicle_discount: 0, payment_mode: 'cash', bank: '', down_payment: '', interest_rate: 9, tenure_months: 24 };
const emiOf = (loan, rate, n) => { const r = rate / 1200; if (loan <= 0 || n <= 0) return 0; if (!r) return loan / n; const k = Math.pow(1 + r, n); return (loan * r * k) / (k - 1); };

export default function NewDocument() {
  const [params] = useSearchParams();
  const [kind, setKind] = useState('invoice');
  const [vehicles, setVehicles] = useState([]);
  const [vehicleId, setVehicleId] = useState(params.get('vehicle') || '');
  const [f, setF] = useState({ ...blank, customer_name: params.get('name') || '', phone: params.get('phone') || '', payment_mode: params.get('payment') === 'emi' ? 'finance' : 'cash' });
  const [extras, setExtras] = useState([]);
  const [msg, setMsg] = useState({ t: '', ok: true });
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/vehicles?status=available').then((list) => {
      setVehicles(list);
      const m = params.get('model');
      if (m && !params.get('vehicle')) { const first = list.find((v) => String(v.vehicle_model_id) === m); if (first) setVehicleId(String(first.id)); else setMsg({ t: 'This customer wants a model that has no stock right now. Add the vehicle on the Stock page first, then make the bill. You can also pick a different vehicle above.', ok: false }); }
    }).catch((e) => setMsg({ t: e.message, ok: false }));
  }, []);
  const veh = vehicles.find((v) => String(v.id) === String(vehicleId));
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const needsVehicle = kind !== 'accessories';

  // On-screen estimate only. The server calculates the real amounts when you save.
  const calc = useMemo(() => {
    let taxable = 0, tax = 0;
    if (needsVehicle && veh) {
      const base = Math.max(0, +veh.model.selling_price - (+f.vehicle_discount || 0));
      taxable += base; tax += (base * veh.model.gst_rate) / 100;
    }
    extras.forEach((x) => { const b = (+x.rate || 0) * (+x.qty || 0); taxable += b; tax += (b * (+x.gst_rate || 0)) / 100; });
    const total = Math.round(taxable + tax);
    const loan = Math.max(0, total - (+f.down_payment || 0));
    return { taxable, tax, total, loan, emi: f.payment_mode === 'finance' ? emiOf(loan, +f.interest_rate || 0, +f.tenure_months || 0) : 0 };
  }, [veh, extras, f, needsVehicle]);

  const addExtra = () => setExtras([...extras, { description: '', qty: 1, rate: '', gst_rate: 18, hsn: '' }]);
  const upd = (i, k, v) => setExtras(extras.map((x, j) => (j === i ? { ...x, [k]: v } : x)));

  const save = async (e) => {
    e.preventDefault(); setBusy(true); setMsg({ t: '', ok: true });
    const body = { ...f, doc_type: kind, vehicle_id: needsVehicle ? vehicleId : null, extras };
    if (f.payment_mode !== 'finance') { body.down_payment = null; body.bank = null; body.interest_rate = null; body.tenure_months = null; }
    try {
      const doc = await api('/documents', { method: 'POST', body });
      setSaved(doc);
      if (kind === 'invoice') setVehicles(vehicles.filter((v) => v.id !== doc.vehicle_id));
      const enq = params.get('enquiry');
      if (kind === 'invoice' && enq) { try { await api(`/test-rides/${enq}`, { method: 'PATCH', body: { status: 'sold' } }); } catch { setMsg({ t: 'The bill is saved, but the enquiry could not be marked Sold. Please change it by hand on the Enquiries page.', ok: false }); } }
    } catch (x) { setMsg({ t: x.message, ok: false }); } finally { setBusy(false); }
  };

  if (saved) return (
    <div className="card done">
      <h1>{saved.number} saved</h1>
      <p>{kind === 'invoice' ? 'The vehicle is now marked as sold.' : kind === 'quotation' ? 'Stock is not changed by a quotation.' : 'Accessories bill is ready.'} Total {inr(saved.total)}.</p>
      {msg.t && <p className="error">{msg.t}</p>}
      <button className="btn dark" onClick={() => downloadPdf(saved.id, saved.number).catch((x) => setMsg({ t: x.message, ok: false }))}>Download PDF</button>{' '}
      <button className="btn ghost" onClick={() => { setSaved(null); setF(blank); setExtras([]); setVehicleId(''); }}>Make another</button>
    </div>
  );

  return (
    <>
      <h1>New bill or quote</h1>
      <div className="tabs" role="tablist">{KINDS.map(([k, l]) => <button key={k} role="tab" aria-selected={kind === k} className={kind === k ? 'on' : ''} onClick={() => setKind(k)}>{l}</button>)}</div>
      <form className="doc-grid" onSubmit={save}>
        <div className="card form-grid">
          {needsVehicle && <label className="span-all">Vehicle (available stock)<select required value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
            <option value="">Choose a vehicle…</option>
            {vehicles.map((v) => <option key={v.id} value={v.id}>{v.model.brand} {v.model.name} {v.model.color} · {v.chassis_no}</option>)}</select></label>}
          <label>Customer name<input required value={f.customer_name} onChange={set('customer_name')} /></label>
          <label>Phone<input required value={f.phone} onChange={set('phone')} inputMode="tel" /></label>
          <label className="span-all">Address<input value={f.address} onChange={set('address')} /></label>
          <label>Customer GSTIN (if any)<input value={f.customer_gstin} onChange={set('customer_gstin')} /></label>
          {needsVehicle && <label>Discount on vehicle (₹, before GST)<input type="number" min="0" value={f.vehicle_discount} onChange={set('vehicle_discount')} /></label>}

          <div className="span-all">
            <h3>Accessories</h3>
            {extras.length > 0 && <div className="extra muted small"><span>Item</span><span>Qty</span><span>Rate ₹ (before GST)</span><span>GST %</span><span></span></div>}
            {extras.map((x, i) => (
              <div className="extra" key={i}>
                <select required value={x.description} onChange={(e) => upd(i, 'description', e.target.value)}>
                  <option value="">Choose accessory…</option>
                  {ACCESSORIES.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
                <input type="number" min="1" title="Quantity" value={x.qty} onChange={(e) => upd(i, 'qty', e.target.value)} />
                <input type="number" min="0" placeholder="Rate ₹" required value={x.rate} onChange={(e) => upd(i, 'rate', e.target.value)} />
                <input type="number" min="0" title="GST %" value={x.gst_rate} onChange={(e) => upd(i, 'gst_rate', e.target.value)} />
                <button type="button" className="btn ghost danger" onClick={() => setExtras(extras.filter((_, j) => j !== i))}>Remove</button>
              </div>))}
            <button type="button" className="btn ghost" onClick={addExtra}>Add accessory</button>
          </div>

          <div className="span-all">
            <h3>Payment</h3>
            <label className="check"><input type="radio" checked={f.payment_mode === 'cash'} onChange={() => setF({ ...f, payment_mode: 'cash' })} /> Full payment</label>{' '}
            <label className="check"><input type="radio" checked={f.payment_mode === 'finance'} onChange={() => setF({ ...f, payment_mode: 'finance' })} /> Finance / EMI</label>
          </div>
          {f.payment_mode === 'finance' && <>
            <label>Bank or finance company<input value={f.bank} onChange={set('bank')} /></label>
            <label>Down payment (₹)<input type="number" min="0" value={f.down_payment} onChange={set('down_payment')} /></label>
            <label>Interest % per year<input type="number" step="0.1" min="0" value={f.interest_rate} onChange={set('interest_rate')} /></label>
            <label>Tenure (months)<input type="number" min="1" value={f.tenure_months} onChange={set('tenure_months')} /></label>
          </>}
        </div>

        <aside className="card summary">
          <div className="vphoto">{veh?.model.image_url ? <img src={veh.model.image_url} alt={`${veh.model.brand} ${veh.model.name}`} /> : <Placeholder />}</div>
          {needsVehicle && <p><b>{veh ? `${veh.model.brand} ${veh.model.name}` : 'No vehicle chosen'}</b><br /><span className="muted small">{veh ? `${veh.model.color || ''} · chassis ${veh.chassis_no}` : 'Pick one to see its photo, so the customer can confirm.'}</span></p>}
          <dl>
            <dt>Taxable value</dt><dd>{inr(calc.taxable)}</dd>
            <dt>GST</dt><dd>{inr(calc.tax)}</dd>
            <dt className="big">Total</dt><dd className="big">{inr(calc.total)}</dd>
            {f.payment_mode === 'finance' && <><dt>Loan amount</dt><dd>{inr(calc.loan)}</dd><dt>EMI per month</dt><dd>{inr(calc.emi)}</dd></>}
          </dl>
          <p className="muted small">On-screen estimate. The final amounts are calculated by the server when you save.</p>
          {msg.t && <p className={msg.ok ? 'ok' : 'error'} role="alert">{msg.t}</p>}
          <button className="btn dark" disabled={busy}>{busy ? 'Saving…' : `Save ${KINDS.find((k) => k[0] === kind)[1].toLowerCase()}`}</button>
        </aside>
      </form>
    </>
  );
}