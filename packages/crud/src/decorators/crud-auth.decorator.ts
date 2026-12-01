import { R } from '../crud/reflection.helper.js';
import { AuthOptions } from '../interfaces/index.js';

export const CrudAuth = (options: AuthOptions) => (target: Object) => {
  R.setCrudAuthOptions(options, target);
};
