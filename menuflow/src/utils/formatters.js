export function formatCurrency(amount, currency = 'UZS') {
  const numeric = Number(amount || 0);
  if (currency === 'UZS') {
    return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(numeric)} UZS`;
  }
  const localeMap = {
    USD: 'en-US',
    EUR: 'de-DE',
    RUB: 'ru-RU',
  };
  return new Intl.NumberFormat(localeMap[currency] || 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'RUB' ? 0 : 2,
  }).format(numeric);
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const ORDER_STATUS_META = {
  pending: { label: 'Pending', color: 'amber' },
  confirmed: { label: 'Confirmed', color: 'blue' },
  preparing: { label: 'Preparing', color: 'indigo' },
  ready: { label: 'Ready', color: 'emerald' },
  completed: { label: 'Completed', color: 'gray' },
  cancelled: { label: 'Cancelled', color: 'red' },
};
