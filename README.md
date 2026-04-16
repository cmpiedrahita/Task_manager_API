# Task Manager API

REST API for task management built with NestJS, PostgreSQL and JWT authentication. Implements user roles, modular architecture and best backend practices.

## Stack

- **NestJS** — modular Node.js framework
- **TypeScript** — static typing
- **PostgreSQL** — relational database
- **TypeORM** — ORM with entity-based schema management
- **JWT** — stateless authentication via Bearer tokens
- **class-validator** — DTO validation
- **Swagger / OpenAPI** — interactive API documentation

---

## Project Structure

```
src/
├── auth/
│   ├── dto/             # register.dto.ts, login.dto.ts
│   ├── strategies/      # jwt.strategy.ts
│   ├── auth.controller.ts
│   ├── auth.service.ts
│   └── auth.module.ts
├── users/
│   ├── entities/        # user.entity.ts
│   ├── users.controller.ts
│   └── users.module.ts
├── tasks/
│   ├── dto/             # create-task.dto.ts, update-task.dto.ts, query-task.dto.ts
│   ├── entities/        # task.entity.ts
│   ├── tasks.controller.ts
│   ├── tasks.service.ts
│   └── tasks.module.ts
├── common/
│   ├── decorators/      # current-user.decorator.ts, roles.decorator.ts
│   ├── filters/         # all-exceptions.filter.ts
│   └── guards/          # roles.guard.ts
├── config/
│   ├── database.config.ts
│   └── jwt.config.ts
├── app.module.ts
└── main.ts
```

---

## Data Models

### User

| Field       | Type     | Notes                        |
|-------------|----------|------------------------------|
| id          | uuid     | Primary key                  |
| email       | string   | Unique                       |
| password    | string   | Bcrypt hashed, never exposed |
| role        | enum     | `user` (default) or `admin`  |
| createdAt   | datetime |                              |
| updatedAt   | datetime |                              |

### Task

| Field       | Type     | Notes                                    |
|-------------|----------|------------------------------------------|
| id          | uuid     | Primary key                              |
| title       | string   |                                          |
| description | string   | Optional                                 |
| status      | enum     | `pending`, `in_progress`, `done`         |
| user_id     | uuid     | Foreign key → users.id                   |
| createdAt   | datetime |                                          |
| updatedAt   | datetime |                                          |

---

## API Endpoints

All routes are prefixed with `/api`.

### Auth

| Method | Path             | Auth | Description          |
|--------|------------------|------|----------------------|
| POST   | /auth/register   | No   | Register a new user  |
| POST   | /auth/login      | No   | Login, receive JWT   |

### Users

| Method | Path       | Auth | Description              |
|--------|------------|------|--------------------------|
| GET    | /users/me  | JWT  | Get own profile          |

### Tasks

| Method | Path         | Auth | Description                              |
|--------|--------------|------|------------------------------------------|
| POST   | /tasks       | JWT  | Create a task                            |
| GET    | /tasks       | JWT  | List tasks (filter + pagination)         |
| GET    | /tasks/:id   | JWT  | Get a single task                        |
| PATCH  | /tasks/:id   | JWT  | Update a task                            |
| DELETE | /tasks/:id   | JWT  | Delete a task                            |

#### GET /tasks — Query Parameters

| Param  | Type   | Description                          |
|--------|--------|--------------------------------------|
| status | enum   | Filter by `pending/in_progress/done` |
| search | string | Search in title or description       |
| page   | number | Page number (default: 1)             |
| limit  | number | Items per page (default: 10)         |

---

## Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL >= 14

### Installation

```bash
git clone https://github.com/<your-username>/task-manager-api.git
cd task-manager-api
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=<your_db_password>
DB_NAME=task_manager

JWT_SECRET=<a_long_random_secret_string>
JWT_EXPIRES_IN=7d
```

### Running the Application

```bash
# Development (watch mode)
npm run start:dev

# Production build
npm run build
npm run start
```

The API will be available at `http://localhost:3000/api`.

### Swagger UI

Interactive documentation is available at:

```
http://localhost:3000/api/docs
```

---

## Authentication Flow

1. Register via `POST /api/auth/register` — returns `{ accessToken }`.
2. Use the token as a Bearer header on all protected routes:
   ```
   Authorization: Bearer <accessToken>
   ```

---

## Role-Based Access

| Role  | Tasks visible          |
|-------|------------------------|
| user  | Only their own tasks   |
| admin | All tasks in the system|

To promote a user to admin, update the `role` column directly in the database (or extend the admin endpoint as needed).

---

## Security Highlights

- Passwords hashed with **bcrypt** (10 salt rounds)
- JWT validated on every protected request via Passport
- `whitelist: true` on the global ValidationPipe strips unknown fields
- `@Exclude()` on the password field prevents it from leaking in any response
- Ownership check on every task mutation — users cannot touch other users' tasks
