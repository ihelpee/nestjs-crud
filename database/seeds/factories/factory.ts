import { faker } from '@faker-js/faker';

export const createCompany = () => ({
  name: faker.company.name(),
  // `domain` é UNIQUE: prefixo aleatório evita colisão entre inserções paralelas do seed
  domain: `${faker.string.uuid()}.${faker.internet.domainName()}`,
  description: faker.lorem.sentence(),
});

export const createProject = (companyId: number) => ({
  name: faker.company.name(),
  companyId,
  description: faker.lorem.sentence(),
  isActive: faker.datatype.boolean(),
});

export const createUserProfile = () => ({
  name: faker.person.firstName(),
});

export const createUser = (companyId: number, projectId: number, profileId: number) => ({
  email: faker.internet.email(),
  isActive: faker.datatype.boolean(),
  name: {
    first: faker.person.firstName(),
    last: faker.person.lastName(),
  },
  projectId,
  companyId,
  profileId,
});

export const createLicense = () => ({
  // faker 10 não tem palavras de tamanho exato 32; limita ao tamanho da coluna
  name: faker.lorem.word().slice(0, 32),
});

export const createUserLicense = (userId: number, licenseId: number) => ({
  userId,
  licenseId,
  yearsActive: faker.number.int({ min: 1, max: 5 }),
});

export const createUserProject = (projectId: number, userId: number) => ({
  projectId,
  userId,
  review: faker.lorem.sentence(),
});

export const createNotes = () => ({
  revisionId: faker.number.int({ min: 1, max: 100 }),
});

export const createDevice = () => ({
  description: faker.lorem.sentence(),
});
