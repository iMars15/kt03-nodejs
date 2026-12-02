# КТ 3–6 — Node.js с использованием фреймворков

Единый проект, в котором каждая следующая КТ расширяет КТ 3. Реализованы Express REST API, Prisma/PostgreSQL, JWT-аутентификация, RBAC, Socket.io, Swagger, тесты и Docker Compose.

## Состав КТ

- КТ 3: модели User/Post/Tag, CRUD, фильтрация, поиск, пагинация и Joi.
- КТ 4: access/refresh JWT, httpOnly cookie, роли, ownership, Helmet и rate limit.
- КТ 5: Socket.io-чат с JWT, комнатами и списком пользователей онлайн.
- КТ 6: PostgreSQL, Redis, Docker Compose, Swagger и 10 тестов Jest/Supertest.

## Запуск

```bash
cp .env.example .env
docker compose up --build
```

API: `http://localhost:3000`, Swagger: `http://localhost:3000/api/docs`, проверка: `GET /health`.

Локально без Docker:

```bash
npm install
npx prisma generate
npx prisma migrate deploy
npm test
npm start
```

## Маршруты

- `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`
- `GET|POST /api/posts`, `GET|PATCH|DELETE /api/posts/:id`
- `GET|POST /api/users`, `GET|PATCH|DELETE /api/users/:id`
- `PATCH /admin/users/:id/role` — только для ADMIN

Для защищённых маршрутов используется `Authorization: Bearer <accessToken>`. Пользователь изменяет и удаляет только свои посты; MODERATOR и ADMIN могут управлять всеми постами, а роль пользователя меняет только ADMIN.

## Socket.io

Токен передаётся в `auth.token`. События: `message:send`, `message:new`, `user:online`, `user:offline`, `room:join`, `room:leave`, `room:message`.

## Проверка

```bash
npm test
```

Тесты покрывают регистрацию, вход, неправильный пароль, защищённый маршрут, ownership, JWT, health и обработку 404.
