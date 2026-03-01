// Local session management for username/password auth
// (Internet Identity is used as the transport layer, but we use username/password for app-level auth)

const SESSION_KEY = 'imeh_session';

export interface AppSession {
  username: string;
  role: 'admin' | 'player';
  linkedAt: number;
}

export function saveSession(session: AppSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function getSession(): AppSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
