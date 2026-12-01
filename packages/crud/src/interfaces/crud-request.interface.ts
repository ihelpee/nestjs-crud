import { ParsedRequestParams } from '@ihelpee/crud-request';

import { CrudRequestOptions } from '../interfaces/index.js';

export interface CrudRequest<AUTH = {}, EXTRA = {}> {
  parsed: ParsedRequestParams<EXTRA>;
  options: CrudRequestOptions;
  /** authenticated user's from request */
  auth?: AUTH;
}
