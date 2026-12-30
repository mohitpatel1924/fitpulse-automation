const windows = new Map<string, { count: number; end: number }>();
export function limited(key: string, max = 30) {
  const now = Date.now();
  const w = windows.get(key);
  if (!w || w.end <= now) {
    windows.set(key, { count: 1, end: now + 60000 });
    return false;
  }
  return ++w.count > max;
}
