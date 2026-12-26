import { useState } from 'react';
import { inr } from '../api';
import './Hero3D.css';

// Your default hero picture: frontend/public/hero-bike.png
const BIKE = '/hero-bike.png';

export default function Hero3D({ onBook, onModels, models = [] }) {
  // Models that have a real photo uploaded by the admin (max 3) can be picked from the right column.
  const withPhoto = models.filter((m) => m.image_url).slice(0, 3);
  const [pick, setPick] = useState(null);
  const sel = pick ? withPhoto.find((m) => m.id === pick) : null;

  return (
    <section className="hero3d">
      <div className="hero-copy">
        <h1>Ride the future,<br /><span>without the noise.</span></h1>
        <p className="lead">Electric two-wheelers you can see and test ride at our showroom.</p>
        <div className="hero3d-actions">
          <a className="solid" href="#models" onClick={onModels}>Explore models</a>
          <a href="#book" onClick={onBook}>Book a test ride</a>
        </div>
      </div>

      <div className="hero-stage">
        <img src={sel ? sel.image_url : BIKE} alt={sel ? `${sel.brand} ${sel.name}` : 'Electric motorcycle, side view'} />
        {sel && <div className="hero-cap"><span>{sel.brand} {sel.name}</span><b>{inr(sel.price_with_gst)}</b></div>}
      </div>

      {withPhoto.length > 1 && (
        <div className="hero-thumbs" aria-label="Pick a model to preview">
          {withPhoto.map((m) => (
            <button key={m.id} className={sel?.id === m.id ? 'on' : ''} onClick={() => setPick(sel?.id === m.id ? null : m.id)} aria-label={`${m.brand} ${m.name}`}>
              <img src={m.image_url} alt="" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
