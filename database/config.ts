import { join } from 'path';

export enum DatabaseType {
  POSTGRES = 'postgres',
  MYSQL = 'mysql',
}

export const createDbConfig = (type: DatabaseType) => ({
  type,
  host: '127.0.0.1',
  port: type === 'postgres' ? 5432 : 3306,
  username: 'ihelpee_crud',
  password: 'ihelpee_crud',
  database: 'ihelpee_crud',
  synchronize: false,
  logging: true,
  entities: [join(process.cwd(), 'integration', './**/*.entity{.ts,.js}')],
  migrationsTableName: 'migrations',
  migrations: [`${join(__dirname, 'migrations')}/*`],
  // MySQL 8 com caching_sha2_password: o mysql2 3.x exige aceitar a chave pública do servidor
  // em conexões sem TLS. Só vale para o banco de testes (127.0.0.1 no CI).
  ...(type === DatabaseType.MYSQL ? { extra: { allowPublicKeyRetrieval: true } } : {}),
});
