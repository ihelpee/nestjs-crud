import { CrudRoutesFactory } from '../crud/index.js';
import { CrudOptions } from '../interfaces/index.js';

export const Crud = (options: CrudOptions) => (target: Object) => {
  const factoryMethod = options.routesFactory || CrudRoutesFactory;
  new factoryMethod(target, options);
};
