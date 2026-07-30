# Project 3: Database Integration

A Node.js + Express REST API backed by SQLite, demonstrating database schema design, CRUD operations, and proper data handling.

## Stack

- **Runtime**: Node.js
- **Framework**: Express
- **Database**: SQLite via `better-sqlite3`

## Project Structure

```
├── src/
│   ├── db/
│   │   ├── database.js   # DB connection & schema bootstrap
│   │   └── schema.sql    # Table definitions
│   ├── models/
│   │   ├── userModel.js  # User CRUD queries
│   │   └── postModel.js  # Post CRUD queries
│   ├── routes/
│   │   ├── users.js      # /users endpoints
│   │   └── posts.js      # /posts endpoints
│   └── server.js         # Express app entry point
├── data/                  # SQLite DB file (auto-created)
└── package.json
```

## Setup

```bash
npm install
npm start        # production
npm run dev      # with auto-reload (nodemon)
```

Server starts on `http://localhost:3000` (override with `PORT` env var).

## API Endpoints

### Users

| Method | Path         | Description       |
|--------|--------------|-------------------|
| GET    | /users       | List all users    |
| GET    | /users/:id   | Get single user   |
| POST   | /users       | Create user       |
| PATCH  | /users/:id   | Update user       |
| DELETE | /users/:id   | Delete user       |

**POST /users body:**
```json
{ "name": "Alice", "email": "alice@example.com" }
```

### Posts

| Method | Path         | Description       |
|--------|--------------|-------------------|
| GET    | /posts       | List all posts    |
| GET    | /posts/:id   | Get single post   |
| POST   | /posts       | Create post       |
| PATCH  | /posts/:id   | Update post       |
| DELETE | /posts/:id   | Delete post       |

**POST /posts body:**
```json
{ "user_id": 1, "title": "Hello World", "body": "My first post" }
```

## Key Design Decisions

- **Parameterized queries** everywhere — no SQL injection risk
- **Foreign key enforcement** enabled via `PRAGMA foreign_keys = ON`
- **WAL journal mode** for better read concurrency
- **Input validation** before hitting the database
- **Cascade deletes**: deleting a user removes their posts automatically
- **Idempotent schema**: `CREATE TABLE IF NOT EXISTS` means safe to restart
