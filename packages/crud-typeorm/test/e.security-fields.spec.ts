import { Controller, INestApplication } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { Crud } from '@ihelpee/crud';
import { Company } from '../../../integration/crud-typeorm/companies';
import { isPg, mySqlConfig, postgresConfig } from '../../../database';
import { HttpExceptionFilter } from '../../../integration/shared/https-exception.filter';
import { CompaniesService } from './__fixture__/companies.service';

jest.setTimeout(60000);

describe('#crud-typeorm › #security › field validation', () => {
  let app: INestApplication;
  let server: any;

  @Crud({
    model: { type: Company },
    query: {
      exclude: ['updatedAt'],
      allow: ['id', 'name', 'domain', 'description'],
      // filtro configurado pelo desenvolvedor sobre campo excluído: deve continuar funcionando
      filter: [{ field: 'updatedAt', operator: 'notnull' }],
    },
  })
  @Controller('companies')
  class CompaniesController {
    constructor(public service: CompaniesService) {}
  }

  beforeAll(async () => {
    const fixture = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({ ...(isPg ? postgresConfig : mySqlConfig) }),
        TypeOrmModule.forFeature([Company]),
      ],
      controllers: [CompaniesController],
      providers: [{ provide: APP_FILTER, useClass: HttpExceptionFilter }, CompaniesService],
    }).compile();
    app = fixture.createNestApplication();
    await app.init();
    server = app.getHttpServer();
  });

  afterAll(async () => app.close());

  it('rejects filter on a field outside allow', async () => {
    const res = await request(server).get('/companies').query({ filter: 'deletedAt||$isnull' });
    expect(res.status).toBe(400);
  });

  it('rejects filter on an excluded field', async () => {
    const res = await request(server).get('/companies').query({ filter: 'updatedAt||$isnull' });
    expect(res.status).toBe(400);
  });

  it('rejects filter on an unknown field', async () => {
    const res = await request(server).get('/companies').query({ filter: 'nonexistent||$eq||x' });
    expect(res.status).toBe(400);
  });

  it('rejects field names with quotes (SQL-shaped input)', async () => {
    const res = await request(server)
      .get('/companies')
      .query({ filter: 'name" OR "1"="1||$eq||x' });
    expect(res.status).toBe(400);
  });

  it('rejects search (s) on a field outside allow', async () => {
    const res = await request(server)
      .get('/companies')
      .query({ s: JSON.stringify({ deletedAt: { $isnull: true } }) });
    expect(res.status).toBe(400);
  });

  it('rejects sort on a field outside allow', async () => {
    const res = await request(server).get('/companies').query({ sort: 'deletedAt,ASC' });
    expect(res.status).toBe(400);
  });

  it('still accepts allowed fields', async () => {
    const res = await request(server).get('/companies').query({ filter: 'name||$notnull' });
    expect(res.status).toBe(200);
  });

  it('keeps developer-configured filters working on excluded fields', async () => {
    const res = await request(server).get('/companies');
    expect(res.status).toBe(200);
  });
});
