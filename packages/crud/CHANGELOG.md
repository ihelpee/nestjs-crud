# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.0.1](https://github.com/ihelpee/nestjs-crud/compare/v3.0.0...v3.0.1) (2026-12-01)

### Bug Fixes

- declara dependências internas e peers faltantes nos pacotes ([0d1eacf](https://github.com/ihelpee/nestjs-crud/commit/0d1eacf21e96c18d56a2f9b44bc386f07c7a5c30))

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

### Bug Fixes

- fixed serialize dto to plain response ([b8dcefa](https://github.com/ihelpee/nestjs-crud/commit/b8dcefa92dc94c97e0f1d5ae1aa4c461d57da451))

# [2.5.0](https://github.com/ihelpee/nestjs-crud/compare/v2.4.0...v2.5.0) (2026-02-26)

**Note:** Version bump only for package @ihelpee/crud

# [2.4.0](https://github.com/ihelpee/nestjs-crud/compare/v2.3.0...v2.4.0) (2026-02-25)

### Features

- implement dynamic cursor pagination for Mongoose, MikroORM and TypeORM ([af1c40c](https://github.com/ihelpee/nestjs-crud/commit/af1c40cb8d5c28b7b49aca5f3e4a2e0b5f1898e4))

# [2.3.0](https://github.com/ihelpee/nestjs-crud/compare/v2.2.3...v2.3.0) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud

## [2.2.3](https://github.com/ihelpee/nestjs-crud/compare/v2.2.2...v2.2.3) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud

## [2.2.2](https://github.com/ihelpee/nestjs-crud/compare/v2.2.1...v2.2.2) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud

## [2.2.1](https://github.com/ihelpee/nestjs-crud/compare/v2.2.0...v2.2.1) (2026-02-25)

**Note:** Version bump only for package @ihelpee/crud

# [2.2.0](https://github.com/ihelpee/nestjs-crud/compare/v2.1.4...v2.2.0) (2026-02-25)

### Bug Fixes

- removed ValidationPipe instance support and updated plainToInstance ([2f1ca59](https://github.com/ihelpee/nestjs-crud/commit/2f1ca598fb355e6db4200c55f5c813367af75925))

### Features

- Add comprehensive TypeScript declaration files across all packages for improved type support. ([b82b66a](https://github.com/ihelpee/nestjs-crud/commit/b82b66a4437f9c1eb1e19a8050eadc67cb877575))
- added useCursor to pagination result ([47bc118](https://github.com/ihelpee/nestjs-crud/commit/47bc118d17659612f514b626183efeb507c440c9))
