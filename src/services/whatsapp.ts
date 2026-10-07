/** Los datos de contacto se editan desde el panel /admin → Configuración. Este archivo solo arma los enlaces. */
export function whatsappUrl(number: string, message: string) {
  const n = (number || "").replace(/\D/g, "");
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}
export function openWhatsApp(number: string, message: string) {
  if (typeof window !== "undefined") window.open(whatsappUrl(number, message), "_blank", "noopener,noreferrer");
}
export const instagramUrl = (user: string) => `https://instagram.com/${user.replace(/^@/, "")}`;
