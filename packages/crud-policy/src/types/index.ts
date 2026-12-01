import type { BaseRouteName } from '@ihelpee/crud';
import type { PolicyActions } from '../constants/index.js';

export type Policy = {
  name: string;
  action: PolicyActions;
};

export type PolicyGuardOpts = {
  routes?: {
    [K in BaseRouteName]?: Policy[];
  };
  policyName: string;
  userPolicyField: string;
  /**
   * Rotas sem `@Policies()` são negadas por padrão (`true`).
   * Para tornar uma rota pública, use `@Policies()` sem argumentos. Padrão: `true`.
   */
  defaultDeny?: boolean;
  extractors?: {
    getResourceIdFromBody: GetResourceIdFromBody;
    getResourceIdFromParams: GetResourceIdFromParams;
  };
};

export type GetResourceIdFromParams = (params: Record<string, unknown>) => unknown;

export type GetResourceIdFromBody = (body: Record<string, unknown>) => unknown;
