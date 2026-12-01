import { optionalRequire } from './optional-require.js';
export function safeRequire<T = any>(path: string, loader?: () => T): T | null {
  try {
    /* istanbul ignore next */
    const pack = loader ? loader() : optionalRequire(path);
    return pack;
  } catch (_) {
    /* istanbul ignore next */
    return null;
  }
}
