import { faker } from '@faker-js/faker';

// Colunas UNIQUE (companies.name/domain, projects.name) precisam ser únicas
// mesmo com inserções paralelas. O faker repete valores com frequência
// (ex.: faker.company.name()), então estes geradores acrescentam sufixo/UUID.

const randomSuffix = () => faker.string.alphanumeric({ length: 8, casing: 'lower' });

export const uniqueCompanyName = () => `${faker.company.name()} ${randomSuffix()}`;

export const uniqueProjectName = () => `${faker.company.name()} ${randomSuffix()}`;

export const uniqueDomain = () => `${faker.string.uuid()}.${faker.internet.domainName()}`;
