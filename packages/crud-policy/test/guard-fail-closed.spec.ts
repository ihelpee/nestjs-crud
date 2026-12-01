import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { BasePolicyGuard } from '../src/guards/BasePolicyGuard';
import { PolicyActions } from '../src/constants';

const makeContext = (user?: any) =>
  ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({ getRequest: () => ({ user, params: {}, body: {} }) }),
  }) as any;

const makeGuard = (policies: any, opts: Record<string, any> = {}) => {
  const reflector: any = { getAllAndOverride: () => policies };
  return new BasePolicyGuard(reflector, {
    userPolicyField: 'policies',
    ...opts,
  } as any);
};

describe('#crud-policy › fail-closed guard', () => {
  it('denies routes without @Policies() by default', () => {
    const guard = makeGuard(undefined);
    expect(() => guard.canActivate(makeContext({ policies: [] }))).toThrow(
      ForbiddenException,
    );
  });

  it('allows routes without @Policies() when defaultDeny is false', () => {
    const guard = makeGuard(undefined, { defaultDeny: false });
    expect(guard.canActivate(makeContext(undefined))).toBe(true);
  });

  it('treats an empty @Policies() as a public route', () => {
    const guard = makeGuard([]);
    expect(guard.canActivate(makeContext(undefined))).toBe(true);
  });

  it('returns 401 when a protected route has no authenticated user', () => {
    const guard = makeGuard([{ name: 'company', action: PolicyActions.Read }]);
    expect(() => guard.canActivate(makeContext(undefined))).toThrow(
      UnauthorizedException,
    );
  });

  it('allows the user with the matching policy', () => {
    const guard = makeGuard([{ name: 'company', action: PolicyActions.Read }]);
    expect(guard.canActivate(makeContext({ policies: ['company:r'] }))).toBe(true);
  });

  it('denies the user without the matching policy', () => {
    const guard = makeGuard([{ name: 'company', action: PolicyActions.Read }]);
    expect(() => guard.canActivate(makeContext({ policies: ['other:r'] }))).toThrow(
      ForbiddenException,
    );
  });
});
