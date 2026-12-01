import { Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { PolicyGuardOpts } from '../../types/index.js';
import { createRequestEntityIdGetter } from '../../utils/get-relevant-id.js';
import { BasePolicyGuard } from '../BasePolicyGuard.js';

export const createGetAndValidateResourceId = (
  opts: Pick<PolicyGuardOpts, 'extractors'>,
) => {
  if (!opts.extractors) {
    return () => null;
  }

  const { getResourceIdFromBody, getResourceIdFromParams } = opts.extractors;

  return createRequestEntityIdGetter(getResourceIdFromBody, getResourceIdFromParams);
};

export const createPolicyGuard = (
  opts: Pick<PolicyGuardOpts, 'extractors' | 'userPolicyField' | 'defaultDeny'>,
) => {
  @Injectable()
  class PolicyGuard extends BasePolicyGuard {
    constructor(public reflector: Reflector) {
      super(reflector, opts);
    }
  }

  return PolicyGuard;
};
