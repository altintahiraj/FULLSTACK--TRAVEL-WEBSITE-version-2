const avatarColors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function getAvatarColor(name = '') {
  return avatarColors[name.charCodeAt(0) % avatarColors.length] || '#6366f1';
}

export function formatDate(str) {
  if (!str) return '—';
  return new Date(str).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function nightsBetween(a, b) {
  if (!a || !b) return '?';
  const diff = (new Date(b) - new Date(a)) / (1000 * 60 * 60 * 24);
  return Math.max(0, Math.round(diff));
}
