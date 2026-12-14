const pad = (n: number) => String(n).padStart(2, '0');

// The local calendar date, "YYYY-MM-DD". Not toISOString(), which gives the UTC date: a
// late-evening file in a time zone ahead of UTC would otherwise carry tomorrow's date.
export const localDate = (time: number | Date = Date.now()): string => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
