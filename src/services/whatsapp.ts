/** Replace with the official international number, digits only (e.g. 595...). */
export const WHATSAPP_NUMBER = "";
export const generalMessage = "Hola IYOSEI PY, quiero recibir información sobre sus productos.";
export function whatsappUrl(message = generalMessage) {
  const number = WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${number ? number : ""}?text=${encodeURIComponent(message)}`;
}
export function openWhatsApp(message = generalMessage) {
  if (typeof window !== "undefined") window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
}
