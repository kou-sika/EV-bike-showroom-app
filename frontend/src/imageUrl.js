export function imageUrl(path) {
  if (!path) return '';

  // remove "http://localhost:8000" from the front
  const clean = path.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, '');

  if (/^(https?:|data:|blob:)/.test(clean)) return clean; // other full links
  if (clean.startsWith('/')) return clean;                // already a path
  if (clean.startsWith('storage/')) return '/' + clean;

  return '/storage/' + clean;          // e.g. "bikes/photo.jpg"
}