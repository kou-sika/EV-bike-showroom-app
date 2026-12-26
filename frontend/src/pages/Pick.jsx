import { useState } from 'react';

// Dropdown with an "Other" choice that opens a typing box.
export default function Pick({ label, value, onChange, options = [], type = 'text', required = false, unit = '' }) {
  const v = value === null || value === undefined ? '' : String(value);
  const opts = options.map(String);
  const [other, setOther] = useState(false);
  const isOther = other || (v !== '' && !opts.includes(v));

  const choose = (e) => {
    const x = e.target.value;
    if (x === '__other') { setOther(true); onChange(''); }
    else { setOther(false); onChange(x); }
  };

  return (
    <>
      <label>{label}{unit ? ` (${unit})` : ''}
        <select required={required} value={isOther ? '__other' : v} onChange={choose}>
          <option value="">Select {label.toLowerCase()}</option>
          {opts.map((o) => <option key={o} value={o}>{o}{unit && type === 'number' ? ` ${unit}` : ''}</option>)}
          <option value="__other">Other (type it)</option>
        </select>
      </label>
      {isOther && (
        <label>{label} (type it)
          <input required={required} type={type} min={type === 'number' ? 0 : undefined} value={v} onChange={(e) => onChange(e.target.value)} />
        </label>
      )}
    </>
  );
}