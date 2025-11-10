// date utils: input value (YYYY-MM-DD), age calc, and pretty print

/** to 'YYYY-MM-DD' for <input type="date"> */
export function toInputDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

/** rough age in years */
export function calcAge(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const diff = Date.now() - birth.getTime();
  return Math.abs(new Date(diff).getUTCFullYear() - 1970);
}

/** locale date or passthrough */
export function prettyDate(dateLike) {
  if (!dateLike) return '—';
  try {
    return new Date(dateLike).toLocaleDateString();
  } catch {
    return String(dateLike);
  }
}
