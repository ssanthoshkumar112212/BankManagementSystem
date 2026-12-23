const TOKEN_KEY = "mbank-access-token";
const ADMIN_KEY = "mbank-admin";

export function getAuthToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

export function getAuthAdmin() {
  const storedAdmin = sessionStorage.getItem(ADMIN_KEY);
  if (!storedAdmin) return null;

  try {
    return JSON.parse(storedAdmin);
  } catch {
    sessionStorage.removeItem(ADMIN_KEY);
    return null;
  }
}

export function saveAuth({ token, admin }) {
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}

export function saveAuthAdmin(admin) {
  sessionStorage.setItem(ADMIN_KEY, JSON.stringify(admin));
}

export function clearAuth() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(ADMIN_KEY);
}
