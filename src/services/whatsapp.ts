/** Datos de contacto oficiales de IYOSEI PY (Distri Look). Editar solo aquí. */
export const WHATSAPP_NUMBER = "595987532151";
export const WHATSAPP_DISPLAY = "+595 987 532151";
export const INSTAGRAM_USER = "distrilook_paraguay";
export const INSTAGRAM_URL = `https://instagram.com/${INSTAGRAM_USER}`;
export const CONTACT_EMAIL = "distrilookpy@gmail.com";

export const generalMessage = "Hola IYOSEI PY, quiero recibir información sobre sus productos.";
export function whatsappUrl(message = generalMessage) {
  const number = WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${number ? number : ""}?text=${encodeURIComponent(message)}`;
}
export function openWhatsApp(message = generalMessage) {
  if (typeof window !== "undefined") window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
}
