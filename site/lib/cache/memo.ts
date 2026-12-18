/** Bounded, process-local cache. In-flight requests share a promise; failures can be retried. */
export function memo<T>(load: (key: string) => Promise<T>, capacity = 16) {
  const entries = new Map<string, Promise<T>>();
  return (key: string) => {
    const existing = entries.get(key);
    if (existing) {
      entries.delete(key);
      entries.set(key, existing);
      return existing;
    }
    const pending = load(key).catch(error => {
      if (entries.get(key) === pending) entries.delete(key);
      throw error;
    });
    entries.set(key, pending);
    if (entries.size > capacity) entries.delete(entries.keys().next().value!);
    return pending;
  };
}
