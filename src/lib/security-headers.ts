/**
 * Encabezados de seguridad de las respuestas del sitio.
 * - X-Frame-Options + frame-ancestors: impiden que otra web muestre la tuya dentro de un marco (clickjacking).
 *   Se permite el editor de Lovable para que la vista previa del editor siga funcionando.
 * - Los demás evitan que el navegador adivine tipos de archivo, limitan lo que se comparte al hacer clic
 *   en un enlace y cierran permisos del dispositivo que esta web no usa.
 */
export const SECURITY_HEADERS: Readonly<Record<string, string>> = {
  "X-Frame-Options": "SAMEORIGIN",
  "Content-Security-Policy": "frame-ancestors 'self' https://lovable.dev https://*.lovable.dev",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};

/** Agrega los encabezados sin pisar los que ya existan. Solo actúa cuando `enabled` es verdadero (sitio publicado). */
export function withSecurityHeaders(response: Response, enabled: boolean): Response {
  if (!enabled) return response;
  // Copia con encabezados modificables: algunas respuestas (p. ej. redirecciones) los traen bloqueados.
  const out = new Response(response.body, response);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) if (!out.headers.has(name)) out.headers.set(name, value);
  return out;
}
