import { PolicyActions } from '../constants/index.js';

export const isReadAction = (action: PolicyActions) => action === PolicyActions.Read;

export const isReadOrWriteAction = (action: PolicyActions) =>
  [PolicyActions.Read, PolicyActions.Write].includes(action);

export const isManageAction = (action: PolicyActions) => action === PolicyActions.Manage;
