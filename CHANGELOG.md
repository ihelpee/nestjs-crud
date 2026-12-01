# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [3.0.1](https://github.com/ihelpee/nestjs-crud/compare/v3.0.0...v3.0.1) (2026-12-01)

### Bug Fixes

- declara dependências internas e peers faltantes nos pacotes ([0d1eacf](https://github.com/ihelpee/nestjs-crud/commit/0d1eacf21e96c18d56a2f9b44bc386f07c7a5c30))
- gera nomes e domínios únicos no seed e nos testes ([4e68243](https://github.com/ihelpee/nestjs-crud/commit/4e6824316ea6c6e47bcf71c368e46723950c7b2a))
- torna domain do seed de empresas único por linha ([5208776](https://github.com/ihelpee/nestjs-crud/commit/5208776a819212074d53b2d32cba706be78c8ea9))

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

## [2.5.2](https://github.com/ihelpee/nestjs-crud/compare/v2.5.1...v2.5.2) (2026-12-01)

### Bug Fixes

- patches de segurança para a linha 2.x (NestJS 11) ([04e3188](https://github.com/ihelpee/nestjs-crud/commit/04e3188f89cec92a1a2a5463cf71a7d693d0acb0))

## [2.5.1](https://github.com/ihelpee/nestjs-crud/compare/v2.5.0...v2.5.1) (2026-04-14)

### Bug Fixes

- bump version class-validator ([79f519b](https://github.com/ihelpee/nestjs-crud/commit/79f519bf28e59e5ef2f8fc5ad4bc730fb4b3b5a2))
- fixed serialize dto to plain response ([b8dcefa](https://github.com/ihelpee/nestjs-crud/commit/b8dcefa92dc94c97e0f1d5ae1aa4c461d57da451))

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

### Bug Fixes

- add build step before publishing to NPM. ([dd66b1b](https://github.com/ihelpee/nestjs-crud/commit/dd66b1b146fc9e42dbe1c24518494455670763c0))

## [2.2.2](https://github.com/ihelpee/nestjs-crud/compare/v2.2.1...v2.2.2) (2026-02-25)

### Bug Fixes

- fixed missing package on publish ([558dc34](https://github.com/ihelpee/nestjs-crud/commit/558dc344da6e14fc3fa0bd2bc0ff48a0738ed5fb))

## [2.2.1](https://github.com/ihelpee/nestjs-crud/compare/v2.2.0...v2.2.1) (2026-02-25)

### Bug Fixes

- adjust path filters to trigger release on workflow changes ([bf38077](https://github.com/ihelpee/nestjs-crud/commit/bf38077063c420dcb207fca1427c180eac14f351))
- force anonymous registry access and clear npmrc in test job ([1607e57](https://github.com/ihelpee/nestjs-crud/commit/1607e5741ef2471765f8c2a3669cc924731192a9))
- migrate CI workflows from npm to yarn and update MikroORM dependencies. ([37b2fb0](https://github.com/ihelpee/nestjs-crud/commit/37b2fb0a49ac48d34ed5f7e25dad02fd7e93d3b1))
- minimal test job to avoid 403 Forbidden on install ([09f5b65](https://github.com/ihelpee/nestjs-crud/commit/09f5b65cb6c1cd7a2ca7b0db0d60ac7bbb039598))
- separate npm authentication from install to avoid 403 ([fb6ba89](https://github.com/ihelpee/nestjs-crud/commit/fb6ba8958799a889eaccdb64aea74793fe241c58))
- switch to npm install for better registry handling on CI ([21ce6d0](https://github.com/ihelpee/nestjs-crud/commit/21ce6d0c904549b9599cf6c78417c13fb326b893))
- update release workflow to handle race conditions and git displacement ([3d92f8a](https://github.com/ihelpee/nestjs-crud/commit/3d92f8acc60bd1f530a1ed7522bbd86c13402f8e))
- update yarn.lock ([b4d31d6](https://github.com/ihelpee/nestjs-crud/commit/b4d31d633ba7ab373b1683f2b3dedc169d2f07bc))

# [2.2.0](https://github.com/ihelpee/nestjs-crud/compare/v2.1.4...v2.2.0) (2026-02-25)

### Bug Fixes

- removed ValidationPipe instance support and updated plainToInstance ([f0b54de](https://github.com/ihelpee/nestjs-crud/commit/f0b54deaf14c1a46b24e790cb6443b2b019e047b))
- removed ValidationPipe instance support and updated plainToInstance ([0455877](https://github.com/ihelpee/nestjs-crud/commit/04558778bf7bfcda7c46bd1541a26ce0e2a0c0c5))
- removed ValidationPipe instance support and updated plainToInstance ([e6ea657](https://github.com/ihelpee/nestjs-crud/commit/e6ea657d7aba30f68c49e6cb97535ad1a21ef419))
- removed ValidationPipe instance support and updated plainToInstance ([2f1ca59](https://github.com/ihelpee/nestjs-crud/commit/2f1ca598fb355e6db4200c55f5c813367af75925))

### Features

- Add comprehensive TypeScript declaration files across all packages for improved type support. ([b82b66a](https://github.com/ihelpee/nestjs-crud/commit/b82b66a4437f9c1eb1e19a8050eadc67cb877575))
- added useCursor to pagination result ([47bc118](https://github.com/ihelpee/nestjs-crud/commit/47bc118d17659612f514b626183efeb507c440c9))
