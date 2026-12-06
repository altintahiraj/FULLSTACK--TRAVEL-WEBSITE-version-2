const avatarColors = ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export function getAvatarColor(name = '') {
  return avatarColors[name.charCodeAt(0) % avatarColors.length] || '#6366f1';
}
