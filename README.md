# Student Profile App

Full-stack web application: user registration/login + student profile creation and view.

**Stack:** React (Vite) · Node.js/Express · MySQL (raw `mysql2` driver) · Docker

---

## Quick Start (Local Development)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running
- Node.js ≥ 18

### 1. Start MySQL

```bash
# From the student-profile-app/ root
docker compose up -d
```

MySQL will start on port **3306** and the `docker-entrypoint-initdb.d` mechanism
automatically runs both migration files on first boot:

| Order | File | What it does |
|---|---|---|
| 1 | `001_init_tables.sql` | Creates `users` and `student_profiles` tables |
| 2 | `002_procedures_triggers.sql` | Creates 4 stored procedures + 4 triggers |

> **Note:** The auto-run only happens on a *fresh* volume. If you've already
> started the container, run migrations manually:
> ```bash
> docker exec -i studentdb_mysql mysql -u appuser -papppassword studentdb < backend/src/db/migrations/001_init_tables.sql
> docker exec -i studentdb_mysql mysql -u appuser -papppassword studentdb < backend/src/db/migrations/002_procedures_triggers.sql
> ```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
# .env already has values matching docker-compose.yml — no changes needed for local dev
npm install
npm run dev
```

Backend runs at **http://localhost:3001**

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** (Vite dev proxy forwards `/api` → backend)

---

## API Reference

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | None | Register a new user |
| `POST` | `/api/auth/login` | None | Login, returns JWT |
| `POST` | `/api/profile` | `Bearer <token>` | Create student profile |
| `GET` | `/api/profile/me` | `Bearer <token>` | View own profile |

---

## OOP Design — Four Pillars Explained

### 1. Abstraction

Three abstract base classes that cannot be instantiated directly:

| Class | File | Contract method(s) |
|---|---|---|
| `Entity` | `src/core/Entity.js` | `toJSON()` |
| `BaseRepository` | `src/core/BaseRepository.js` | `create()`, `findOne()` |
| `BaseService` | `src/core/BaseService.js` | `execute()` |

Each class checks `new.target` in its constructor and throws if you try to
instantiate the base class directly:

```js
// Throws: "Entity is an abstract class..."
const e = new Entity(1);

// Works fine:
const u = new User(1, "a@b.com", "hash");
```

### 2. Inheritance

```
Entity
├── User            (src/models/User.js)
└── StudentProfile  (src/models/StudentProfile.js)

BaseRepository
├── UserRepository    (src/repositories/UserRepository.js)
└── ProfileRepository (src/repositories/ProfileRepository.js)

BaseService
├── RegisterUserService  (src/services/RegisterUserService.js)
├── LoginUserService     (src/services/LoginUserService.js)
├── CreateProfileService (src/services/CreateProfileService.js)
└── GetProfileService    (src/services/GetProfileService.js)
```

Every concrete class calls `super(...)` to chain to the base constructor and
inherits all base-class methods automatically.

### 3. Encapsulation

`User.js` stores the bcrypt password hash in a **JavaScript `#` private field**:

```js
class User extends Entity {
  #passwordHash;  // ← true private field, not just a naming convention

  constructor(id, email, passwordHash) {
    super(id);
    this.email = email;
    this.#passwordHash = passwordHash;  // stored privately
  }

  verifyPassword(bcrypt, plain) {
    return bcrypt.compareSync(plain, this.#passwordHash);  // only access point
  }

  toJSON() {
    return { id: this.id, email: this.email };  // hash is EXCLUDED
  }
}
```

Attempting `user.#passwordHash` from outside the class is a **SyntaxError at
parse time** — the JavaScript engine enforces the boundary.

### 4. Polymorphism

All four services inherit and override the same `execute()` method from
`BaseService`. The controllers call them through a shared `runService` helper:

```js
// authController.js
async function runService(service, input, res) {
  const result = await service.execute(input);  // same call for ALL services
  return result;
}

// Works identically for both:
runService(registerService, req.body, res);  // calls RegisterUserService.execute()
runService(loginService,    req.body, res);  // calls LoginUserService.execute()
```

The `runService` function has no `if/switch` on the service type — the runtime
dispatches to the correct `execute()` override automatically (subtype
polymorphism / Liskov Substitution Principle).

---

## Database — Stored Procedures & Triggers

All application INSERT and SELECT operations go through stored procedures.
No raw `INSERT` or `SELECT` SQL appears in the Node.js application code.

| Name | Type | Purpose |
|---|---|---|
| `sp_register_user` | Procedure | Insert user, return id/email |
| `sp_get_user_by_email` | Procedure | Fetch user row for login |
| `sp_create_student_profile` | Procedure | Insert profile, return id |
| `sp_get_student_profile` | Procedure | Fetch profile by user_id |
| `trg_users_before_update` | Trigger | Auto-update `updated_at` |
| `trg_profiles_before_update` | Trigger | Auto-update `updated_at` |
| `trg_profiles_validate_gpa_insert` | Trigger | Enforce 0.0–4.0 GPA on INSERT |
| `trg_profiles_validate_gpa_update` | Trigger | Enforce 0.0–4.0 GPA on UPDATE |

The GPA constraint is enforced at the **database level** (triggers fire before
INSERT/UPDATE) rather than only in the application, so the rule holds even if
data is inserted via a DB admin tool or another service.

---

## AWS Deployment Overview

See the `/infra/` directory for detailed notes:

| File | Covers |
|---|---|
| `ec2-setup-notes.md` | EC2 instance setup, Node.js install, PM2, security groups |
| `rds-setup-notes.md` | RDS MySQL creation, security groups, running migrations |
| `s3-cloudfront-setup-notes.md` | S3 static hosting, CloudFront distribution |

**High-level flow:**

```
Browser → CloudFront → S3 (React static files)
                 ↓
Browser JS → EC2 (Express API, port 80/443)
                 ↓
          → RDS MySQL (port 3306, private SG)
```

---

## Project Structure

```
student-profile-app/
├── docker-compose.yml
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   └── src/
│       ├── core/           # Abstract base classes (Abstraction)
│       ├── models/         # User, StudentProfile (Inheritance, Encapsulation)
│       ├── repositories/   # DB access via stored procedures (Inheritance)
│       ├── services/       # Business logic, override execute() (Polymorphism)
│       ├── controllers/    # HTTP handlers, runService dispatcher
│       ├── middleware/      # JWT auth middleware
│       ├── routes/         # Express router + DI wiring
│       ├── db/
│       │   ├── pool.js
│       │   └── migrations/
│       │       ├── 001_init_tables.sql
│       │       └── 002_procedures_triggers.sql
│       ├── app.js
│       └── server.js
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── context/AuthContext.jsx   # JWT in memory, not localStorage
│       ├── api/client.js             # Axios instance
│       ├── pages/
│       │   ├── RegisterPage.jsx
│       │   ├── LoginPage.jsx
│       │   ├── ProfileCreatePage.jsx
│       │   └── ProfileViewPage.jsx
│       ├── App.jsx                   # Router + protected routes
│       ├── main.jsx
│       └── index.css
├── infra/
│   ├── ec2-setup-notes.md
│   ├── rds-setup-notes.md
│   └── s3-cloudfront-setup-notes.md
└── diagrams/
    └── architecture-excalidraw-notes.md
```
