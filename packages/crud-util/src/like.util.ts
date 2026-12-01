/**
 * Escapa `%`, `_` e `\` para uso literal dentro de LIKE/ILIKE.
 */
export const escapeLike = (value: unknown): string =>
  String(value).replace(/[\\%_]/g, '\\$&');
