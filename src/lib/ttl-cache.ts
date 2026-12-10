/**
 * Guarda el resultado de una carga costosa unos segundos y comparte la carga en curso entre visitas simultáneas.
 * Los errores no se guardan. Con `ttlMs <= 0` no guarda nada (útil en desarrollo).
 */
export function ttlCache<T>(ttlMs: number, load: () => Promise<T>, now: () => number = Date.now): () => Promise<T> {
  let value: { at: number; data: T } | undefined;
  let inflight: Promise<T> | undefined;
  return async () => {
    if (ttlMs <= 0) return load();
    if (value && now() - value.at < ttlMs) return value.data;
    if (inflight) return inflight;
    inflight = load()
      .then((data) => { value = { at: now(), data }; return data; })
      .finally(() => { inflight = undefined; });
    return inflight;
  };
}
