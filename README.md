# BEAJS19

E-Commerce Application - NestJS (Config, MongoDB, Class Validator, User Model, Repository, Security Service, Hooks)

## Setup

1. Install: `npm install`
2. Copy `.env.example` to `.env.development` and set your values (`PORT`, `DB_URI`, `SALT_ROUND`, `ENCRYPTION_KEY`)
3. Run: `npm run start:dev` (reads `.env.development`)
4. Production: set `NODE_ENV=production` and create `.env.production`

## Folder Structure

```
src/
  common/
    decorator/    MatchBetweenFields, AtLeastOneField
    enum/         user.enum.ts
    interceptor/  logging.interceptor.ts
    interface/    user.interface.ts
    module/       security.module.ts, security.service.ts
    pipe/         zod-validation.pipe.ts
    repository/   database.repository.ts, user.repository.ts
  model/          user.model.ts (schema + hooks)
  modules/
    authentication/   controller, service, module, Dto/
    product/
    demo/
```

## Routes

| Method | Route | Notes |
| ------ | ----- | ----- |
| GET | `/` | Hello World |
| POST | `/auth/signup` | class-validator DTO, hashes password, encrypts phone |
| POST | `/auth/login` | Checks email and password |
| POST | `/products` | Body validated with Zod (`name`, `price`, optional `description`, `stock`) |
| GET | `/products` | Query: `search`, `inStock`, `page`, `limit` |
| GET | `/products/:id` | `ParseIntPipe` on `id` |
| PATCH | `/products/:id` | At least one field, Zod validated |
| DELETE | `/products/:id` | Deletes one product |
| POST | `/demo/echo/:id` | `@Param`, `@Query`, `@Body`, `@Headers` |
| GET | `/demo/express` | `@Req` and `@Res` (Express) |
| GET | `/demo/slow` | 2s delay (RxJS `delay`) |
| POST | `/demo/pipe/param` | `ValidationPipe` on the param, `@ValidateIf` |
| GET | `/demo/pipe/method` | `@UsePipes` on the method, `@Transform` |
| PATCH | `/demo/pipe/global` | Global pipe, `@AtLeastOneField` |

## Notes

- Pipes: global (`main.ts`), class (`AuthenticationController`), method and param (demo routes).
- Users are saved in MongoDB (`User` model). Products still live in memory.
- Hooks (`user.model.ts`) use `SecurityService` through `MongooseModule.forFeatureAsync`: hash password and encrypt phone on save, hide archived users on find, soft delete on update/delete (`paranoid: false` and `force: true` skip the hooks).
- The password is never returned in responses.
- Project is ESM (`"type": "module"`): relative imports end in `.js`.
- Express is the HTTP platform. `@nestjs/platform-node` (`NodeAdapter`) is the other option.
- `LoggingInterceptor` uses `ExecutionContext` (`getType`, `switchToHttp`, `getClass`, `getHandler`) and RxJS `tap`.
- Tests: `npm test` (unit), `npm run test:e2e` (no database needed)

## Postman Documentation

https://assignment19-e-commerce-api.docs.buildwithfern.com
