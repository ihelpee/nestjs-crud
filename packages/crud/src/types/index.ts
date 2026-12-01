import {
  QueryFilter,
  SCondition,
} from '@ihelpee/crud-request';
import { getRouteSchema } from '../constants.js';

export type BaseRoute = ReturnType<typeof getRouteSchema>[number];

export type QueryFilterFunction = (
  search?: SCondition,
  getMany?: boolean,
) => SCondition | void;
export type QueryFilterOption = QueryFilter[] | SCondition | QueryFilterFunction;
