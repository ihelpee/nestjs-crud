import { Controller, INestApplication } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { Crud } from '@ihelpee/crud';
import { Company } from '../../../integration/crud-typeorm/companies';
import { isPg, mySqlConfig, postgresConfig } from '../../../database';
import { HttpExceptionFilter } from '../../../integration/shared/https-exception.filter';
import { CompaniesService } from './__fixture__/companies.service';

jest.setTimeout(60000);

describe('#crud-typeorm › #security › LIKE escape and include_deleted', () => {
  let app: INestApplication;
  let server: any;

  @Crud({
    model: { type: Company },
    query: { allow: ['id', 'name', 'domain', 'description'], softDelete: true },
  })
  @Controller('companies')
  class CompaniesController {
    constructor(public service: CompaniesService) {}
  }

  @Crud({
    model: { type: Company },
    query: {
      allow: ['id', 'name', 'domain', 'description'],
      softDelete: true,
      allowIncludeDeleted: false,
    },
  })
  @Controller('companies-locked')
  class CompaniesLockedController {
    constructor(public service: CompaniesService) {}
  }

  beforeAll(async () => {
    const fixture = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({ ...(isPg ? postgresConfig : mySqlConfig) }),
        TypeOrmModule.forFeature([Company]),
      ],
      controllers: [CompaniesController, CompaniesLockedController],
      providers: [{ provide: APP_FILTER, useClass: HttpExceptionFilter }, CompaniesService],
    }).compile();
    app = fixture.createNestApplication();
    await app.init();
    server = app.getHttpServer();
  });

  afterAll(async () => app.close());

  // sem paginação a resposta é um array; com paginação vem em `data`
  const rowsOf = (body: any): any[] => (Array.isArray(body) ? body : body.data);

  it('treats % from the client as a literal in $contL', async () => {
    const res = await request(server).get('/companies').query({ filter: 'name||$contL||%' });
    expect(res.status).toBe(200);
    expect(rowsOf(res.body)).toHaveLength(0);
  });

  it('treats _ from the client as a literal in $startsL', async () => {
    const res = await request(server).get('/companies').query({ filter: 'name||$startsL||_' });
    expect(res.status).toBe(200);
    expect(rowsOf(res.body)).toHaveLength(0);
  });

  it('still matches literal text with $contL', async () => {
    const res = await request(server).get('/companies').query({ filter: 'name||$contL||a' });
    expect(res.status).toBe(200);
  });

  // o parâmetro reconhecido pelo parser é `include_deleted`
  it('allows include_deleted by default', async () => {
    const res = await request(server).get('/companies').query({ include_deleted: 1 });
    expect(res.status).toBe(200);
  });

  it('rejects include_deleted when allowIncludeDeleted is false', async () => {
    const res = await request(server).get('/companies-locked').query({ include_deleted: 1 });
    expect(res.status).toBe(400);
  });

  it('still serves normal requests when allowIncludeDeleted is false', async () => {
    const res = await request(server).get('/companies-locked');
    expect(res.status).toBe(200);
  });
});
