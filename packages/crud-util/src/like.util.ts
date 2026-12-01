/**
 * Escapa os curingas de LIKE (`%`, `_`) e a própria barra invertida, para que o valor
 * digitado pelo cliente seja comparado como texto literal.
 * O escape padrão de LIKE é a barra invertida tanto no PostgreSQL quanto no MySQL.
 */
export const escapeLike = (value: unknown): string =>
  String(value).replace(/[\\%_]/g, '\\$&');
