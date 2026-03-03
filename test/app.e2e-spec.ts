import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { DataSource } from 'typeorm';

describe('AuthModule (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();

    dataSource = app.get(DataSource);
    await dataSource.synchronize(true);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/auth/register (POST)', () => {
    it('should register a new employer', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@ecm.rw',
          password: 'password123',
          role: 'employer',
          name: 'ECM Test Inc',
          tin: '987654321',
          sector: 'Testing',
          registrationDate: '2023-01-01',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('access_token');
    });

    it('should fail if email is invalid', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'not-an-email',
          password: 'password123',
          role: 'employer',
        });

      expect(response.status).toBe(400);
      expect((response.body as { message: string[] }).message).toContain(
        'email must be an email',
      );
    });
  });

  describe('/auth/login (POST)', () => {
    it('should login an existing user', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@ecm.rw',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('access_token');
    });

    it('should fail with incorrect password', async () => {
      const response = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'test@ecm.rw',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
    });
  });
});
