/**
 * Parte el título de portada en [texto normal, palabras destacadas].
 * La usan la web y la vista previa del panel, para que siempre muestren lo mismo.
 */
export function splitHeadline(text: string, words: number): [string, string] {
  const parts = text.trim().split(/\s+/);
  const n = Math.min(words, parts.length - 1); // siempre queda al menos una palabra sin destacar
  if (n < 1) return [text, ""];
  return [parts.slice(0, -n).join(" "), parts.slice(-n).join(" ")];
}
