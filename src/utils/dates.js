export const isValidDate = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T00:00:00'));

export const daysUntil = (s) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(s + 'T00:00:00');
  return Math.round((d - today) / 86400000);
};