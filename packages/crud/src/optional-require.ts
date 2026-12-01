import { createRequire } from 'node:module';

/**
 * `require` não existe em módulos ESM. Usado só para carregar peers opcionais
 * (ex.: @nestjs/swagger, class-validator) sem quebrar quem não os instalou.
 */
export const optionalRequire = createRequire(import.meta.url);
