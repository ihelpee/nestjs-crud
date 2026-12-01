import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { POLICY_NAME_METADATA } from '../constants/index.js';
import type { PolicyGuardOpts, Policy } from '../types/index.js';
import { validatePolicies } from '../utils/validate.js';
import { createGetAndValidateResourceId } from './utils/index.js';

export class BasePolicyGuard implements CanActivate {
  constructor(
    public reflector: Reflector,
    public opts: Pick<PolicyGuardOpts, 'extractors' | 'userPolicyField' | 'defaultDeny'>,
  ) {}

  public canActivate(context: ExecutionContext): Promise<boolean> | boolean {
    const requiredPolicies = this.getRequiredPolicies(context);

    if (!requiredPolicies) {
      // sem @Policies(): negado por padrão (fail-closed), a menos que defaultDeny seja false
      if (this.opts.defaultDeny === false) {
        return true;
      }
      throw new ForbiddenException();
    }

    // @Policies() explícito (sem políticas) = rota pública
    if (requiredPolicies.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    if (!user) {
      throw new UnauthorizedException();
    }

    const isAllowed = this.hasCorrectPolicies(context);

    if (!isAllowed) {
      throw new ForbiddenException();
    }

    return true;
  }

  public getRequiredPolicies(context: ExecutionContext): Policy[] | undefined {
    return this.reflector.getAllAndOverride<Policy[] | undefined>(POLICY_NAME_METADATA, [
      context.getHandler(),
      context.getClass(),
    ]);
  }

  public getAndValidateResourceId(
    params: Record<string, unknown>,
    body: Record<string, unknown>,
  ) {
    return createGetAndValidateResourceId({
      extractors: this.opts.extractors,
    })(params, body);
  }

  public hasCorrectPolicies(context: ExecutionContext) {
    const requiredPolicies = this.getRequiredPolicies(context);
    const { user, params, body } = context.switchToHttp().getRequest();
    const entityId = this.getAndValidateResourceId(params, body);

    return validatePolicies(
      requiredPolicies,
      user[this.opts.userPolicyField] ?? [],
      entityId,
    );
  }
}
