const BASE = '/api';

// turns "http://localhost:8000/storage/..." into "/storage/..."
const fixUrl = (key, value) =>
  typeof value === 'string'
    ? value.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?=\/)/, '')
    : value;

export const getToken = () => localStorage.getItem('jk_token');

export async function api(path, { method = 'GET', body, form } = {}) {
  const headers = { Accept: 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let payload;
  if (form) payload = form;
  else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const res = await fetch(BASE + path, { method, headers, body: payload });
  const data = res.status === 204 ? null : await res.text().then((t) => JSON.parse(t, fixUrl)).catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) { localStorage.removeItem('jk_token'); location.href = '/login'; }
    const first = data?.errors && Object.values(data.errors)[0]?.[0];
    throw new Error(first || data?.message || 'Something went wrong. Please try again.');
  }
  return data;
}

export async function downloadPdf(id, number) {
  const res = await fetch(`${BASE}/documents/${id}/pdf`, { headers: { Authorization: `Bearer ${getToken()}` } });
  if (!res.ok) throw new Error('Could not create the PDF. Check that laravel-dompdf is installed.');
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: `${number}.pdf` });
  a.click();
  URL.revokeObjectURL(url);
}

export const inr = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

// Default HSN and GST per vehicle type. Always confirm with your auditor; the admin can edit both on each model.
export const TYPES = {
  scooter: { label: 'Scooter', hsn: '8711', gst: 5 },
  motorbike: { label: 'Motorbike', hsn: '8711', gst: 5 },
  'e-cycle': { label: 'E-cycle', hsn: '8711', gst: 5 },
  moped: { label: 'Moped', hsn: '8711', gst: 5 },
  cargo: { label: 'Goods two-wheeler', hsn: '8711', gst: 5 },
};
export const typeLabel = (t) => TYPES[t]?.label || t;
export const BRANDS = ['Ather', 'Ola Electric', 'TVS', 'Bajaj', 'Hero Electric', 'Revolt', 'Okinawa', 'Ampere'];
export const COLOURS = ['White', 'Black', 'Red', 'Blue', 'Grey', 'Green', 'Yellow', 'Silver'];
export const RANGES = [50, 75, 100, 125, 150, 180];
export const SPEEDS = [25, 45, 60, 80, 100];
export const BATTERIES = ['1.5 kWh', '2 kWh', '3 kWh', '4 kWh', '5 kWh'];
