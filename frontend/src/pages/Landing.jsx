import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, inr, TYPES, typeLabel } from '../api';
import Hero3D from './Hero3D';

const BODY = '#d3d5da', DARK = '#2a2b31', RED = '#e23d2e', GLASS = '#bfd0da';
const Wheel = ({ x, y = 185, r = 34 }) => (
  <g><circle cx={x} cy={y} r={r} fill={DARK} /><circle cx={x} cy={y} r={r * 0.5} fill="#e8e9eb" /><circle cx={x} cy={y} r={r * 0.15} fill={RED} /></g>
);
const ART = {
  scooter: <>
    <path d="M60 150 Q70 100 130 98 L190 98 Q205 98 208 118 L212 150 Z" fill={BODY} />
    <path d="M95 92 Q150 78 205 92 L205 102 L95 106 Z" fill={DARK} />
    <path d="M205 160 H290 V172 H205 Z" fill="#b6b8be" />
    <path d="M240 168 Q262 130 275 78 L296 82 Q290 130 302 168 Z" fill={BODY} />
    <path d="M292 72 L315 185" stroke={DARK} strokeWidth="8" strokeLinecap="round" />
    <path d="M268 66 L304 58" stroke={DARK} strokeWidth="7" strokeLinecap="round" />
    <circle cx="300" cy="78" r="9" fill="#ffe9a8" /><path d="M285 152 Q315 134 345 152" stroke={RED} strokeWidth="8" fill="none" strokeLinecap="round" />
    <Wheel x={95} /><Wheel x={315} /></>,
  motorbike: <>
    <path d="M150 112 Q196 88 246 104 L238 124 L150 126 Z" fill={RED} />
    <path d="M80 110 Q124 98 156 106 L150 122 L80 126 Z" fill={DARK} />
    <path d="M166 124 H244 L236 168 H174 Z" fill={BODY} /><rect x="186" y="132" width="40" height="24" rx="5" fill={RED} opacity=".85" />
    <path d="M96 185 L190 154" stroke={DARK} strokeWidth="9" strokeLinecap="round" />
    <path d="M282 92 L318 185" stroke={DARK} strokeWidth="8" strokeLinecap="round" />
    <path d="M262 82 L298 76" stroke={DARK} strokeWidth="7" strokeLinecap="round" />
    <circle cx="302" cy="100" r="11" fill="#ffe9a8" stroke={DARK} strokeWidth="3" />
    <Wheel x={92} r={38} /><Wheel x={318} r={38} /></>,
  moped: <>
    <path d="M105 150 Q112 112 150 108 L210 108 Q226 108 230 128 L236 156 L120 156 Z" fill={BODY} />
    <path d="M112 104 Q165 90 214 104 L212 114 L112 118 Z" fill={DARK} />
    <path d="M214 160 H282 V170 H214 Z" fill="#b6b8be" />
    <path d="M250 168 Q266 130 276 84 L294 88 Q290 132 300 168 Z" fill={BODY} />
    <path d="M290 76 L312 185" stroke={DARK} strokeWidth="8" strokeLinecap="round" />
    <path d="M268 70 L302 62" stroke={DARK} strokeWidth="7" strokeLinecap="round" />
    <circle cx="298" cy="84" r="8" fill="#ffe9a8" />
    <path d="M150 170 L178 190 M178 190 L200 178" stroke={DARK} strokeWidth="5" strokeLinecap="round" fill="none" />
    <Wheel x={100} r={30} /><Wheel x={312} r={30} /></>,
  'e-cycle': <>
    <g stroke={DARK} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="95" cy="175" r="48" /><circle cx="305" cy="175" r="48" />
      <path d="M95 175 L185 175 L160 105 L270 105 L305 175 M185 175 L270 105 M160 105 L95 175" />
      <path d="M270 105 L262 78 M246 76 L284 76 M150 96 H182" /></g>
    <rect x="190" y="132" width="62" height="16" rx="8" transform="rotate(-44 221 140)" fill={RED} />
    <circle cx="95" cy="175" r="13" fill={RED} /><circle cx="185" cy="175" r="8" fill={DARK} /></>,
  cargo: <>
    <rect x="40" y="74" width="120" height="78" rx="8" fill={RED} /><path d="M40 100 H160" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
    <text x="100" y="134" textAnchor="middle" fontSize="30" fontWeight="800" fill="#fff">EV</text>
    <path d="M150 150 Q158 110 196 106 L232 106 Q246 106 250 126 L254 152 Z" fill={BODY} />
    <path d="M165 100 Q205 88 240 100 L240 110 L165 112 Z" fill={DARK} />
    <path d="M250 160 H300 V170 H250 Z" fill="#b6b8be" />
    <path d="M262 168 Q276 130 284 82 L302 86 Q298 132 308 168 Z" fill={BODY} />
    <path d="M298 78 L320 185" stroke={DARK} strokeWidth="8" strokeLinecap="round" />
    <path d="M278 72 L310 64" stroke={DARK} strokeWidth="7" strokeLinecap="round" />
    <circle cx="306" cy="86" r="8" fill="#ffe9a8" />
    <Wheel x={90} r={32} /><Wheel x={318} r={32} /></>,
};

/** A clean illustration of the vehicle type. Shown until the admin uploads a real photo. */
export function Placeholder({ type = 'scooter' }) {
  return (
    <svg viewBox="0 0 400 240" className="placeholder" role="img" aria-label={`Illustration of ${typeLabel(type)}`}>
      <ellipse cx="200" cy="222" rx="150" ry="9" fill="#000" opacity=".08" />
      {ART[type] || ART.scooter}
    </svg>
  );
}

function BuyDialog({ model, onClose }) {
  const [f, setF] = useState({ name: '', phone: '', payment: '', note: '' });
  const [msg, setMsg] = useState({ t: '', ok: true });
  const [done, setDone] = useState(false);
  const send = async (e) => {
    e.preventDefault(); setMsg({ t: '', ok: true });
    try {
      await api('/public/test-ride', { method: 'POST', body: { ...f, payment: f.payment || null, note: f.note || null, kind: 'enquiry', vehicle_model_id: model.id } });
      setDone(true);
    } catch (x) { setMsg({ t: x.message, ok: false }); }
  };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="card dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        {done ? (<>
          <h3>Thank you!</h3>
          <p>{model.in_stock ? `Our sales team will call you soon about the ${model.brand} ${model.name}.` : `The ${model.brand} ${model.name} is out of stock right now. We have noted your interest and will call you as soon as it arrives.`}</p>
          <button className="btn dark" onClick={onClose}>Close</button>
        </>) : (<form onSubmit={send} className="dialog-form">
          <h3>{model.in_stock ? 'I want to buy' : 'Pre-book this vehicle'}</h3>
          <p className="muted">{model.brand} {model.name} {model.color} · {inr(model.price_with_gst)} with GST</p>
          {!model.in_stock && <p className="small">Currently out of stock. Leave your details and we will call you when it arrives.</p>}
          <label>Your name<input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>Phone number<input required inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
          <label>How will you pay?<select value={f.payment} onChange={(e) => setF({ ...f, payment: e.target.value })}><option value="">Not sure yet</option><option value="cash">Cash or full payment</option><option value="emi">EMI or finance</option></select></label>
          <label>Anything we should know? (optional)<input value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} /></label>
          {msg.t && <p className={msg.ok ? 'ok' : 'error'} role="alert">{msg.t}</p>}
          <div><button className="btn dark">Send</button>{' '}<button type="button" className="btn ghost" onClick={onClose}>Cancel</button></div>
        </form>)}
      </div>
    </div>
  );
}

const WHY = [
  ['Low running cost', 'Charging at home costs a fraction of petrol for the same distance.'],
  ['Quiet and smooth', 'No engine noise or gear changes. Just twist and go.'],
  ['Less servicing', 'Fewer moving parts means fewer oil changes and repairs.'],
];

export default function Landing() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState('');
  const [type, setType] = useState('');
  const [tr, setTr] = useState({ name: '', phone: '', vehicle_model_id: '', preferred_date: '' });
  const [trMsg, setTrMsg] = useState({ t: '', ok: true });
  const [buy, setBuy] = useState(null);
  const [menu, setMenu] = useState(false);
  useEffect(() => { api('/public/home').then(setData).catch(() => setErr('The showroom data could not be loaded. Please check that the server is running.')); }, []);

  const models = data?.models || [];
  const shop = data?.shop || { shop_name: 'JK EV Bike Showroom' };
  const brands = [...new Set(models.map((m) => m.brand))];
  const shown = models.filter((m) => !type || m.type === type);

  const book = async (e) => {
    e.preventDefault(); setTrMsg({ t: '', ok: true });
    try { const r = await api('/public/test-ride', { method: 'POST', body: { ...tr, vehicle_model_id: tr.vehicle_model_id || null, preferred_date: tr.preferred_date || null } }); setTrMsg({ t: r.message, ok: true }); setTr({ name: '', phone: '', vehicle_model_id: '', preferred_date: '' }); }
    catch (x) { setTrMsg({ t: x.message, ok: false }); }
  };
  const goto = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); };

  return (
    <div className="landing">
      <header className="nav">
    <nav className={menu ? 'links open' : 'links'} onClick={() => setMenu(false)}>
    <a href="#models" onClick={goto('models')}>Models</a>
    <a href="#types" onClick={goto('types')}>Vehicle types</a>
    <a href="#why" onClick={goto('why')}>Why electric</a>
    <a href="#contact" className="only-phone" onClick={goto('contact')}>Contact</a>
   </nav>
  <Link to="/" className="logo">⚡ {shop.shop_name}</Link>
  <nav className="right">
    <a href="#contact" className="contact" onClick={goto('contact')}>Contact</a>
    <Link className="pill-btn" to="/login">Staff login</Link>
    <button type="button" className="menu-btn" aria-label="Menu" onClick={() => setMenu(!menu)}>☰</button>
  </nav>
</header>

      <Hero3D onBook={goto('book')} onModels={goto('models')} models={models} />
      {err && <p className="error center">{err}</p>}

      {brands.length > 0 && <section className="block brands"><h2>Brands in our showroom</h2><div className="type-row">{brands.map((b) => <span key={b} className="brand-chip">{b}</span>)}</div></section>}

      <section id="types" className="block">
        <h2>Choose your kind of ride</h2>
        <div className="type-row">{Object.entries(TYPES).map(([k, v]) => (
          <button key={k} className={`type-chip ${type === k ? 'on' : ''}`} onClick={() => { setType(type === k ? '' : k); document.getElementById('models')?.scrollIntoView({ behavior: 'smooth' }); }}>
            {v.label}<span className="muted small"> {models.filter((m) => m.type === k).length || ''}</span></button>))}</div>
      </section>

      <section id="models" className="block">
        <h2>{type ? typeLabel(type) + 's' : 'Our models'}</h2>
        <div className="cards">
          {shown.map((m) => (
            <article className="card vcard" key={m.id}>
              <div className="vphoto">{m.image_url ? <img src={m.image_url} alt={`${m.brand} ${m.name} ${m.color || ''}`} /> : <Placeholder type={m.type} />}</div>
              <h3>{m.brand} {m.name}</h3>
              <p className="muted">{[typeLabel(m.type), m.color].filter(Boolean).join(' · ')}</p>
              <p className="small">{[m.range_km && `${m.range_km} km range`, m.top_speed && `${m.top_speed} km/h`].filter(Boolean).join(' · ')}</p>
              <p className="price">{inr(m.price_with_gst)} <span className="muted small">with GST</span></p>
              <p className={m.in_stock ? 'ok small' : 'muted small'}>{m.in_stock ? `${m.in_stock} in stock` : 'Ask about delivery time'}</p>
              <button className="btn dark" onClick={() => setBuy(m)}>{m.in_stock ? 'I want to buy' : 'Pre-book'}</button>
            </article>))}
        </div>
        {!shown.length && <p className="muted">{models.length ? 'No models of this type right now. Ask us about upcoming stock.' : 'We are adding our models. Please call us for details.'}</p>}
      </section>

      <section id="why" className="block why">
        <h2>Why go electric</h2>
        <div className="why-grid">{WHY.map(([h, p]) => <div key={h}><h3>{h}</h3><p>{p}</p></div>)}</div>
      </section>

      <section id="book" className="block book">
        <div><h2>Book a test ride</h2><p className="muted">Tell us when you would like to come. We will call to confirm.</p></div>
        <form className="card form-grid" onSubmit={book}>
          <label>Your name<input required value={tr.name} onChange={(e) => setTr({ ...tr, name: e.target.value })} /></label>
          <label>Phone number<input required inputMode="tel" value={tr.phone} onChange={(e) => setTr({ ...tr, phone: e.target.value })} /></label>
          <label>Vehicle<select value={tr.vehicle_model_id} onChange={(e) => setTr({ ...tr, vehicle_model_id: e.target.value })}><option value="">Any model</option>{models.map((m) => <option key={m.id} value={m.id}>{m.brand} {m.name} {m.color}</option>)}</select></label>
          <label>Preferred date<input type="date" min={new Date().toISOString().slice(0, 10)} value={tr.preferred_date} onChange={(e) => setTr({ ...tr, preferred_date: e.target.value })} /></label>
          <div className="span-all">{trMsg.t && <p className={trMsg.ok ? 'ok' : 'error'} role="alert">{trMsg.t}</p>}<button className="btn dark">Request test ride</button></div>
        </form>
      </section>

      <footer id="contact" className="foot">
        <div><b>{shop.shop_name}</b><br />{shop.address}</div>
        <div>Phone: <a href={`tel:${shop.phone}`}>{shop.phone}</a><br />{shop.email}</div>
        <div>{shop.hours}</div>
      </footer>
      {buy && <BuyDialog model={buy} onClose={() => setBuy(null)} />}
    </div>
  );
}