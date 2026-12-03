export const money = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);

export const time = (iso) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });

export const day = (iso) =>
  new Date(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

export const duration = (from, to) => {
  const mins = Math.round((new Date(to) - new Date(from)) / 60000);
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
};

/** Three-letter code shown on cards. */
const CODES = { Mumbai: 'BOM', Delhi: 'DEL', Pune: 'PNQ', Bengaluru: 'BLR', Nashik: 'ISK', Goa: 'GOI' };
export const code = (city) => CODES[city] || city.slice(0, 3).toUpperCase();

/** yyyy-mm-dd for a day counted from today, in local time. */
export const isoDate = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
