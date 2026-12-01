const { pathsToModuleNameMapper } = require('ts-jest');
const { compilerOptions } = require('./tsconfig.json');

module.exports = {
  preset: "ts-jest",
  moduleFileExtensions: ["js", "json", "ts"],
  moduleNameMapper: {
    // imports relativos ESM usam '.js'; o Jest resolve para o arquivo .ts
    '^(\\.{1,2}/.*)\\.js$': '$1',
    ...pathsToModuleNameMapper(compilerOptions.paths, { prefix: '<rootDir>/' }),
  },
  rootDir: ".",
  testRegex: ".*\\.spec\\.ts$",
  transform: {
    // Nest 12 e suas dependências são ESM-only: transpila o JS desses pacotes para CJS
    "^.+\\.(t|j)s$": "<rootDir>/jest.transformer.js",
  },
  transformIgnorePatterns: [
    "/node_modules/(?!(@nestjs|path-to-regexp|es-toolkit|file-type|strtok3|token-types|@tokenizer|uint8array-extras|iterare|uid|load-esm|fast-safe-stringify|@faker-js|uuid)/)",
  ],
  collectCoverageFrom: ["**/*.(t|j)s"],
  coverageDirectory: "../coverage",
  testEnvironment: "node",
  testPathIgnorePatterns: ["/node_modules/"],
};
