import { RequestQueryBuilderOptions } from '@ihelpee/crud-request';

import { AuthGlobalOptions } from './auth-options.interface.js';
import { OperatorsOptions } from './operators-options.interface.js';
import { ParamsOptions } from './params-options.interface.js';
import { RoutesOptions } from './routes-options.interface.js';

export interface CrudGlobalConfig {
  queryParser?: RequestQueryBuilderOptions;
  auth?: AuthGlobalOptions;
  routes?: RoutesOptions;
  params?: ParamsOptions;
  operators?: OperatorsOptions;
  query?: {
    limit?: number;
    maxLimit?: number;
    cache?: number | false;
    alwaysPaginate?: boolean;
    softDelete?: boolean;
  };
  serialize?: {
    getMany?: false;
    get?: false;
    create?: false;
    createMany?: false;
    update?: false;
    replace?: false;
    delete?: false;
    recover?: false;
  };
}
