module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    moduleFileExtensions: ['ts', 'js', 'json', 'node'],
    moduleNameMapper: {
        // imports relativos ESM usam '.js'; o Jest resolve para o arquivo .ts
        '^(\\.{1,2}/.*)\\.js$': '$1',
    },
    transform: {
        // transformer compartilhado: também transpila dependências ESM-only do Nest 12
        '^.+\\.(t|j)s$': '<rootDir>/../../jest.transformer.js',
    },
    transformIgnorePatterns: [
        '/node_modules/(?!(@nestjs|path-to-regexp|es-toolkit|file-type|strtok3|token-types|@tokenizer|uint8array-extras|iterare|uid|load-esm|fast-safe-stringify)/)',
    ],
    testMatch: ['**/test/**/*.spec.(ts|js)'],
};
