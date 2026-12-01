import {
  BadRequestException,
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import {
  RequestQueryException,
  RequestQueryParser,
  SCondition,
  QueryFilter,
} from '@ihelpee/crud-request';
import { isNil, isFunction, isArrayFull, hasLength } from '@ihelpee/crud-util';
import { ClassTransformOptions } from 'class-transformer';

import { CrudActions, PARSED_CRUD_REQUEST_KEY } from '../constants.js';
import { CrudRequest, MergedCrudOptions } from '../interfaces/index.js';
import { QueryFilterFunction } from '../types/index.js';
import { CrudBaseInterceptor } from './crud-base.interceptor.js';

// nome de campo seguro: identificador, opcionalmente com caminho por ponto (ex.: `company.name`)
const SAFE_FIELD_REGEX = /^[A-Za-z_][A-Za-z0-9_]*(\.[A-Za-z_][A-Za-z0-9_]*)*$/;

@Injectable()
export class CrudRequestInterceptor
  extends CrudBaseInterceptor
  implements NestInterceptor
{
  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest();

    try {
      /* istanbul ignore else */
      if (!req[PARSED_CRUD_REQUEST_KEY]) {
        const { ctrlOptions, crudOptions, action } = this.getCrudInfo(context);
        const parser = RequestQueryParser.create();

        parser.parseQuery(req.query, crudOptions.operators?.custom);
        // valida apenas a entrada do cliente, antes de mesclar filtros de auth/configuração
        this.validateUserInput(parser, crudOptions.query || {});

        let auth = null;
        if (!isNil(ctrlOptions)) {
          const search = this.getSearch(parser, crudOptions, action, req.params);
          auth = this.getAuth(parser, crudOptions, req);
          parser.search = auth.or
            ? { $or: [auth.or, { $and: search }] }
            : { $and: [auth.filter, ...search] };
        } else {
          parser.search = { $and: this.getSearch(parser, crudOptions, action) };
        }

        req[PARSED_CRUD_REQUEST_KEY] = this.getCrudRequest(
          parser,
          crudOptions,
          auth?.auth,
        );
      }

      return next.handle();
    } catch (error) {
      /* istanbul ignore next */
      throw error instanceof RequestQueryException
        ? new BadRequestException(error.message)
        : error;
    }
  }

  /**
   * Valida os campos enviados pelo cliente (filter, or, search, sort, fields):
   * - o nome precisa ser um identificador seguro (sem espaços, aspas, operadores SQL, `$`);
   * - campos simples precisam estar em `allow` (se definido) e fora de `exclude`.
   * Campos relacionais (`a.b`) são validados pelo próprio ORM (relações permitidas).
   */
  protected validateUserInput(parser: RequestQueryParser, query: Record<string, any>) {
    const deny = (msg: string): never => {
      throw new RequestQueryException(msg);
    };

    const checkField = (field: unknown) => {
      if (typeof field !== 'string' || !SAFE_FIELD_REGEX.test(field)) {
        deny('Invalid field name');
      }
      const name = field as string;
      if (name.includes('.')) {
        return;
      }
      if (isArrayFull(query.exclude) && query.exclude.includes(name)) {
        deny(`Field "${name}" is not allowed`);
      }
      if (isArrayFull(query.allow) && !query.allow.includes(name)) {
        deny(`Field "${name}" is not allowed`);
      }
    };

    const walkSearch = (node: any) => {
      if (!node || typeof node !== 'object') {
        return;
      }
      for (const key of Object.keys(node)) {
        if (key.startsWith('$')) {
          const value = node[key];
          if (Array.isArray(value)) {
            value.forEach(walkSearch);
          } else if (value && typeof value === 'object') {
            walkSearch(value);
          }
        } else {
          checkField(key);
        }
      }
    };

    (parser.filter || []).forEach((f: any) => checkField(f.field));
    (parser.or || []).forEach((f: any) => checkField(f.field));
    (parser.sort || []).forEach((s: any) => checkField(s.field));
    (parser.fields || []).forEach((f: any) => checkField(f));
    walkSearch(parser.search);

    if (query.allowIncludeDeleted === false && parser.includeDeleted === 1) {
      deny('includeDeleted is not allowed');
    }
  }

  getCrudRequest(
    parser: RequestQueryParser,
    crudOptions: Partial<MergedCrudOptions>,
    auth?: any,
  ): CrudRequest {
    const parsed = parser.getParsed();
    const { query, routes, params, operators } = crudOptions;
    return {
      parsed,
      options: {
        query,
        routes,
        params,
        operators,
      },
      auth,
    };
  }

  getSearch(
    parser: RequestQueryParser,
    crudOptions: Partial<MergedCrudOptions>,
    action: CrudActions,
    params?: any,
  ): SCondition[] {
    // params condition
    const paramsSearch = this.getParamsSearch(parser, crudOptions, params);

    // if `CrudOptions.query.filter` is a function then return transformed query search conditions
    if (isFunction(crudOptions.query.filter)) {
      const filterCond =
        (crudOptions.query.filter as QueryFilterFunction)(
          parser.search,
          action === CrudActions.ReadAll,
        ) || /* istanbul ignore next */ {};

      return [...paramsSearch, filterCond];
    }

    // if `CrudOptions.query.filter` is array or search condition type
    const optionsFilter = isArrayFull(crudOptions.query.filter)
      ? (crudOptions.query.filter as QueryFilter[]).map(parser.convertFilterToSearch)
      : [(crudOptions.query.filter as SCondition) || {}];

    let search: SCondition[] = [];

    if (parser.search) {
      search = [parser.search];
    } else if (hasLength(parser.filter) && hasLength(parser.or)) {
      search =
        parser.filter.length === 1 && parser.or.length === 1
          ? [
              {
                $or: [
                  parser.convertFilterToSearch(parser.filter[0]),
                  parser.convertFilterToSearch(parser.or[0]),
                ],
              },
            ]
          : [
              {
                $or: [
                  { $and: parser.filter.map(parser.convertFilterToSearch) },
                  { $and: parser.or.map(parser.convertFilterToSearch) },
                ],
              },
            ];
    } else if (hasLength(parser.filter)) {
      search = parser.filter.map(parser.convertFilterToSearch);
    } else {
      if (hasLength(parser.or)) {
        search =
          parser.or.length === 1
            ? [parser.convertFilterToSearch(parser.or[0])]
            : /* istanbul ignore next */ [
                {
                  $or: parser.or.map(parser.convertFilterToSearch),
                },
              ];
      }
    }

    return [...paramsSearch, ...optionsFilter, ...search];
  }

  getParamsSearch(
    parser: RequestQueryParser,
    crudOptions: Partial<MergedCrudOptions>,
    params?: any,
  ): SCondition[] {
    if (params) {
      parser.parseParams(params, crudOptions.params);

      return isArrayFull(parser.paramsFilter)
        ? parser.paramsFilter.map(parser.convertFilterToSearch)
        : [];
    }

    return [];
  }

  getAuth(
    parser: RequestQueryParser,
    crudOptions: Partial<MergedCrudOptions>,
    req: any,
  ): { filter?: any; or?: any; auth?: any } {
    const auth: any = {};

    /* istanbul ignore else */
    if (crudOptions.auth) {
      const userOrRequest = crudOptions.auth.property
        ? req[crudOptions.auth.property]
        : req;

      if (crudOptions.auth.property && req[crudOptions.auth.property]) {
        if (typeof req[crudOptions.auth.property] === 'object') {
          if (Object.keys(req[crudOptions.auth.property]).length > 0) {
            auth.auth = req[crudOptions.auth.property];
          }
        } else {
          auth.auth = req[crudOptions.auth.property];
        }
      }

      if (isFunction(crudOptions.auth.or)) {
        auth.or = crudOptions.auth.or(userOrRequest);
      }

      if (isFunction(crudOptions.auth.filter) && !auth.or) {
        auth.filter =
          crudOptions.auth.filter(userOrRequest) || /* istanbul ignore next */ {};
      }

      if (isFunction(crudOptions.auth.persist)) {
        parser.setAuthPersist(crudOptions.auth.persist(userOrRequest));
      }

      const options: ClassTransformOptions = {};
      if (isFunction(crudOptions.auth.classTransformOptions)) {
        Object.assign(options, crudOptions.auth.classTransformOptions(userOrRequest));
      }

      if (isFunction(crudOptions.auth.groups)) {
        options.groups = crudOptions.auth.groups(userOrRequest);
      }
      parser.setClassTransformOptions(options);
    }

    return auth;
  }
}
