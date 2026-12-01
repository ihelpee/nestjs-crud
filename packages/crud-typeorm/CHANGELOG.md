# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.0.1](https://github.com/ihelpee/nestjs-crud/compare/v3.0.0...v3.0.1) (2026-12-01)

### Bug Fixes

- declara dependências internas e peers faltantes nos pacotes ([0d1eacf](https://github.com/ihelpee/nestjs-crud/commit/0d1eacf21e96c18d56a2f9b44bc386f07c7a5c30))
- gera nomes e domínios únicos no seed e nos testes ([4e68243](https://github.com/ihelpee/nestjs-crud/commit/4e6824316ea6c6e47bcf71c368e46723950c7b2a))

# [3.0.0](https://github.com/ihelpee/nestjs-crud/compare/v2.5.1...v3.0.0) (2026-12-01)

- feat!: suporte ao NestJS 12, TypeScript 6 e ESM ([be0bec8](https://github.com/ihelpee/nestjs-crud/commit/be0bec89b3999c622b2bffaf3eb6c24bfa6ea708))

### BREAKING CHANGES

- - pacotes publicados são ESM ("type": "module" e campo "exports"); caminhos
    internos como @ihelpee/crud/lib/... deixam de ser acessíveis
  - consumidores CommonJS dependem de require(esm), disponível no Node 22.12+
  - engines: node >=22.12
  - suporte somente ao NestJS 12
  - policy: rotas sem @Policies() são negadas por padrão (defaultDeny)
  - filtros: allow/exclude passam a valer também para filter, or, search, sort e fields
  - nomes de campo validados por allowlist de identificadores
  - LIKE: % e \_ vindos do cliente são tratados como texto literal
  - include_deleted pode ser bloqueado com allowIncludeDeleted: false

## [2.5.1](https://github.com/ihelpee/nestjs-crud/compare/v2.5.0...v2.5.1) (2026-04-14)

**Note:** Version bump only for package @ihelpee/crud-typeorm

# [2.5.0](https://github.com/ihelpee/nestjs-crud/compare/v2.4.0...v2.5.0) (2026-02-26)

### Features

- improve cursor pagination logic in MikroORM and Mongoose services and add new tests. ([931d3b8](https://github.com/ihelpee/nestjs-crud/commit/931d3b84157817e7cfbcbdfa68c7b2b35ebc239b))

# [2.4.0](https://github.com/ihelpee/nestjs-crud/compare/v2.3.0...v2.4.0) (2026-02-25)

### Features

- implement dynamic cursor pagination for Mongoose, MikroORM and TypeORM ([af1c40c](https://github.com/ihelpee/nestjs-crud/commit/af1c40cb8d5c28b7b49aca5f3e4a2e0b5f1898e4))

# [2.3.0](https://github.com/ihelpee/nestjs-crud/compare/v2.2.3...v2.3.0) (2026-02-25)

### Features

- Implement cursor-based pagination across MikroORM, Mongoose, and TypeORM CRUD services. ([d43b5b3](https://github.com/ihelpee/nestjs-crud/commit/d43b5b3e7e80e7d1692cbaf7d10a3ee32c2f32b9))

## [2.2.3](https://github.com/ihelpee/nestjs-crud/compare/v2.2.2...v2.2.3) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud-typeorm

## [2.2.2](https://github.com/ihelpee/nestjs-crud/compare/v2.2.1...v2.2.2) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud-typeorm

## [2.2.1](https://github.com/ihelpee/nestjs-crud/compare/v2.2.0...v2.2.1) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud-typeorm

# [2.2.0](https://github.com/ihelpee/nestjs-crud/compare/v2.1.4...v2.2.0) (2026-02-25)

### Features

- Add comprehensive TypeScript declaration files across all packages for improved type support. ([b82b66a](https://github.com/ihelpee/nestjs-crud/commit/b82b66a4437f9c1eb1e19a8050eadc67cb877575))
- added useCursor to pagination result ([47bc118](https://github.com/ihelpee/nestjs-crud/commit/47bc118d17659612f514b626183efeb507c440c9))
