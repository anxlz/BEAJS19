import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppController } from './../src/app.controller.js';
import { AppService } from './../src/app.service.js';
import { SecurityService } from './../src/common/module/security.service.js';
import { UserRepository } from './../src/common/repository/user.repository.js';
import { AuthenticationController } from './../src/modules/authentication/authentication.controller.js';
import { AuthenticationService } from './../src/modules/authentication/authentication.service.js';
import { DemoModule } from './../src/modules/demo/demo.module.js';
import { ProductsModule } from './../src/modules/product/products.module.js';

// Fake Repository
const users: Record<string, any>[] = [];
const fakeUserRepository = {
  findOne: ({ filter }: { filter: { email: string } }) =>
    Promise.resolve(users.find((u) => u.email === filter.email) ?? null),
  createOne: ({ data }: { data: Record<string, any> }) => {
    const user: Record<string, any> = { ...data, id: String(users.length + 1) };
    users.push(user);
    return Promise.resolve({
      toJSON: () => ({ id: user.id, email: user.email }),
    });
  },
};
const fakeSecurityService = {
  compare: (plain: string, hash: string) => Promise.resolve(plain === hash),
};

// No Database Needed
describe('E-Commerce API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ProductsModule, DemoModule],
      controllers: [AppController, AuthenticationController],
      providers: [
        AppService,
        AuthenticationService,
        { provide: UserRepository, useValue: fakeUserRepository },
        { provide: SecurityService, useValue: fakeSecurityService },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    // Same As Main
    app.useGlobalPipes(new ValidationPipe());
    await app.init();
    users.length = 0;
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET / returns hello', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });

  it('POST /products creates a product', async () => {
    const res = await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Phone', price: 100, stock: 3 })
      .expect(201);

    expect(res.body.product).toMatchObject({ id: 1, name: 'Phone', stock: 3 });
  });

  it('POST /products rejects invalid body', async () => {
    const res = await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'P', price: -5 })
      .expect(400);

    expect(res.body.message).toBe('Validation failed');
    expect(res.body.errors).toHaveLength(2);
  });

  it('GET /products/:id rejects a non-number id', () => {
    return request(app.getHttpServer()).get('/products/abc').expect(400);
  });

  it('GET /products/:id returns 404 when missing', () => {
    return request(app.getHttpServer()).get('/products/99').expect(404);
  });

  it('PATCH /products/:id rejects an empty body', async () => {
    await request(app.getHttpServer())
      .post('/products')
      .send({ name: 'Phone', price: 100 });

    await request(app.getHttpServer())
      .patch('/products/1')
      .send({})
      .expect(400);
  });

  it('GET /products validates query pipes', async () => {
    await request(app.getHttpServer()).get('/products?page=abc').expect(400);
    await request(app.getHttpServer())
      .get('/products?inStock=maybe')
      .expect(400);
    await request(app.getHttpServer())
      .get('/products?page=1&limit=5')
      .expect(200);
  });

  it('POST /demo/echo/:id returns request data', async () => {
    const res = await request(app.getHttpServer())
      .post('/demo/echo/7?lang=en')
      .set('User-Agent', 'test-agent')
      .send({ hi: 'there' })
      .expect(201);

    expect(res.body).toEqual({
      param: '7',
      query: { lang: 'en' },
      body: { hi: 'there' },
      userAgent: 'test-agent',
    });
  });

  it('GET /demo/express uses req and res', async () => {
    const res = await request(app.getHttpServer())
      .get('/demo/express')
      .expect(200);

    expect(res.body.platform).toBe('express');
  });

  const signup = {
    username: 'Ahmed Ali',
    email: 'ahmed@test.com',
    phone: '+201142951602',
    password: 'Mahmoud@12345',
    confirmPassword: 'Mahmoud@12345',
  };

  it('POST /auth/signup creates a user', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/signup')
      .send(signup)
      .expect(201);

    expect(res.body).toEqual({
      message: 'signup',
      data: { id: '1', email: 'ahmed@test.com' },
    });
  });

  it('POST /auth/signup rejects a used email', async () => {
    await request(app.getHttpServer()).post('/auth/signup').send(signup);
    await request(app.getHttpServer())
      .post('/auth/signup')
      .send(signup)
      .expect(409);
  });

  it('POST /auth/signup rejects wrong confirmPassword', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ ...signup, confirmPassword: 'nope' })
      .expect(400);

    expect(res.body.message).toContain('confirmPassword must match password');
  });

  it('POST /auth/signup blocks extra fields (class pipe)', async () => {
    const res = await request(app.getHttpServer())
      .post('/auth/signup')
      .send({ ...signup, role: 1 })
      .expect(400);

    expect(res.body.message).toContain('property role should not exist');
  });

  it('POST /auth/login checks the password', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'ahmed@test.com', password: 'Mahmoud@12345' })
      .expect(404);
  });

  it('POST /demo/pipe/param uses ValidateIf (param pipe)', async () => {
    await request(app.getHttpServer())
      .post('/demo/pipe/param')
      .send({ type: 'email', email: 'a@b.com' })
      .expect(201);
    await request(app.getHttpServer())
      .post('/demo/pipe/param')
      .send({ type: 'email' })
      .expect(400);
    await request(app.getHttpServer())
      .post('/demo/pipe/param')
      .send({ type: 'email', email: 'a@b.com', extra: 1 })
      .expect(400);
  });

  it('GET /demo/pipe/method transforms the flag (method pipe)', async () => {
    const res = await request(app.getHttpServer())
      .get('/demo/pipe/method?flag=true')
      .expect(200);

    expect(res.body).toMatchObject({ flag: true, type: 'boolean' });
    await request(app.getHttpServer())
      .get('/demo/pipe/method?flag=maybe')
      .expect(400);
  });

  it('PATCH /demo/pipe/global needs one field (global pipe)', async () => {
    await request(app.getHttpServer())
      .patch('/demo/pipe/global')
      .send({})
      .expect(400);
    await request(app.getHttpServer())
      .patch('/demo/pipe/global')
      .send({ username: 'Sara Ali' })
      .expect(200);
  });
});
