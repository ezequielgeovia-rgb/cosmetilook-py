/**
 * Guarda el RESULTADO de una carga costosa unos segundos (solo datos ya resueltos).
 *
 * IMPORTANTE (Cloudflare Workers): nunca se guarda ni se comparte una promesa entre visitas. Si una visita se
 * cancela a la mitad, su promesa no se resuelve jamás, y cualquier otra visita que la esperara quedaría
 * bloqueada para siempre. Por eso cada visita que encuentra la caché vencida hace su propia carga.
 * Los errores no se guardan. Con `ttlMs <= 0` no guarda nada (útil en desarrollo).
 */
export function ttlCache<T>(ttlMs: number, load: () => Promise<T>, now: () => number = Date.now): () => Promise<T> {
  let value: { at: number; data: T } | undefined;
  return async () => {
    if (ttlMs <= 0) return load();
    if (value && now() - value.at < ttlMs) return value.data;
    const data = await load();
    value = { at: now(), data };
    return data;
  };
}
