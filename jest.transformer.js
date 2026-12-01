// Transformer do Jest, para rodar o Nest 12 (e suas dependências ESM-only) no runtime CJS do Jest.
//
//  - arquivos .ts (código do projeto): ts-jest padrão, sem alterações de configuração
//  - arquivos .js (dependências ESM-only, ex.: @nestjs/* 12, es-toolkit, file-type...):
//      transpilados para CJS via TypeScript (transpileModule, com esModuleInterop só para eles),
//      após adaptar os trechos que existem apenas em ESM:
//        * `const require = createRequire(import.meta.url)` colide com o `require` do wrapper CJS
//          (em CJS o `require` nativo já resolve relativo ao arquivo, então a linha é removida)
//        * `import.meta.url` vira a URL do arquivo via __filename
const crypto = require('crypto');
const ts = require('typescript');
const { TsJestTransformer } = require('ts-jest');

const CACHE_VERSION = 'esm-compat-v5';

const tsTransformer = new TsJestTransformer();

const IMPORT_META_URL = /import\.meta\.url/g;
const CREATE_REQUIRE_DECL = /const require\s*=\s*[\w.()\s]*createRequire\([^;]*\);?/g;

const isJs = (sourcePath) => /\.jsx?$/.test(sourcePath);

const adaptEsm = (sourceText) =>
  sourceText
    .replace(CREATE_REQUIRE_DECL, '')
    .replace(IMPORT_META_URL, '("file://" + __filename)');

const transpileJs = (sourceText, sourcePath) =>
  ts.transpileModule(adaptEsm(sourceText), {
    fileName: sourcePath,
    compilerOptions: {
      allowJs: true,
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
      sourceMap: false,
    },
  }).outputText;

module.exports = {
  getCacheKey(sourceText, sourcePath, ...rest) {
    if (isJs(sourcePath)) {
      return crypto
        .createHash('sha1')
        .update(CACHE_VERSION)
        .update(sourcePath)
        .update(sourceText)
        .digest('hex');
    }
    return tsTransformer.getCacheKey(sourceText, sourcePath, ...rest);
  },
  process(sourceText, sourcePath, options) {
    if (isJs(sourcePath)) {
      return { code: transpileJs(sourceText, sourcePath) };
    }
    // `import.meta` não compila com module CommonJS (TS1343): troca pela mesma URL usada nos .js
    const source = sourceText.includes('import.meta.url')
      ? sourceText.replace(IMPORT_META_URL, '("file://" + __filename)')
      : sourceText;
    return tsTransformer.process(source, sourcePath, options);
  },
};
