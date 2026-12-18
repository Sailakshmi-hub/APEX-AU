// Payments are SIMULATED (see POST /api/bookings/:id/pay). No money moves.
export const fmt = (n) => (n ? `₹${n}` : 'Free');
// Preview only: the server calculates the charged amount.
export const amounts = (unit, count, rate) => {
  const subtotal = unit * count;
  const service = Math.round((subtotal * rate) / 100);
  return { subtotal, service, total: subtotal + service };
};
export const todayStr = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
export const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
export const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Punjab National Bank', 'Kotak Mahindra Bank', 'Canara Bank'];
export const luhn = (n) => { let s = 0, d = false; for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } s += x; d = !d; } return s % 10 === 0; };
