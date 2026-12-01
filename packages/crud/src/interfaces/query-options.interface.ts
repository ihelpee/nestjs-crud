import {
  QueryFields,
  QuerySort,
} from '@ihelpee/crud-request/lib/types/request-query.types';

import { QueryFilterOption } from '../types';

export interface QueryOptions {
  allow?: QueryFields;
  exclude?: QueryFields;
  persist?: QueryFields;
  filter?: QueryFilterOption;
  join?: JoinOptions;
  sort?: QuerySort[];
  limit?: number;
  maxLimit?: number;
  cache?: number | false;
  alwaysPaginate?: boolean;
  softDelete?: boolean;
  /**
   * Permite que o cliente use `include_deleted=1` para listar registros apagados logicamente.
   * Só tem efeito com `softDelete: true`. Padrão: `true`. Use `false` para bloquear (retorna 400).
   */
  allowIncludeDeleted?: boolean;
  useCursor?: boolean | string;
}

export interface JoinOptions {
  [key: string]: JoinOption;
}

export interface JoinOption {
  alias?: string;
  allow?: QueryFields;
  eager?: boolean;
  exclude?: QueryFields;
  persist?: QueryFields;
  select?: boolean;
  required?: boolean;
}
