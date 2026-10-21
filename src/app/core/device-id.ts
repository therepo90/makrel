const STORAGE_KEY = 'makrel.deviceId';

let cached: string | null = null;

// Na razie gracz to po prostu urządzenie - id trzymamy w localStorage.
export function getDeviceId(): string {
  if (cached) {
    return cached;
  }
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      cached = stored;
      return stored;
    }
  } catch {
    // brak dostępu do storage - id tylko na tę sesję
  }

  const fresh = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  cached = fresh;
  try {
    localStorage.setItem(STORAGE_KEY, fresh);
  } catch {
    // trudno
  }
  return fresh;
}
