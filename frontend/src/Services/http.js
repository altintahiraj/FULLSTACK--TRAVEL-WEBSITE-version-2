export function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
