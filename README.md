# Todo

The existing Todo project, refined with a compact dark-only interface and a responsive React dashboard, Redux Toolkit, an Express API and MongoDB. Sign-in uses a username and password. Account recovery uses a private, single-use recovery code.

## Prerequisites

- Node.js 20.19+ (Node 22 LTS recommended) and npm 10+
- MongoDB 6+ locally, or a hosted MongoDB deployment

## Install and run

```sh
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`. Set `MONGODB_URI`, `CLIENT_ORIGIN` and a unique `JWT_SECRET` at least 32 characters long. Generate a secret with:

```sh
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start MongoDB, then run `npm run dev` from the project root. Open http://localhost:5173. Vite proxies `/api` to port 5000. Individual services can be started with `npm run dev -w backend` and `npm run dev -w frontend`.

A lockfile could not be generated in the original build environment. Run `npm install` on a network-enabled machine, review and commit the generated `package-lock.json`, then use `npm ci` in future installations. This archive does not include dependencies or built assets.

## Configuration

### Backend (`backend/.env`)

| Variable        | Purpose                                                                                                              |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`      | `development` or `production`. In production cookies are Secure and `CLIENT_ORIGIN` must be HTTPS.                   |
| `PORT`          | API port, default 5000.                                                                                              |
| `MONGODB_URI`   | MongoDB connection string. Use a dedicated database and least-privilege credentials.                                 |
| `JWT_SECRET`    | A unique random signing secret, at least 32 characters. Never commit it. Rotating it invalidates signed sessions.    |
| `CLIENT_ORIGIN` | Exact frontend origin, without a path or trailing slash. Used for CORS and state-changing request origin validation. |
| `TRUST_PROXY`   | Number of trusted proxy hops, default `0`. Set to `1` only with exactly one trusted proxy in front.                  |

### Frontend (`frontend/.env`)

`VITE_API_URL` is optional. Leave empty for the development proxy or a same-origin production reverse proxy. If using a separate API origin, set it to that HTTPS origin, configure `CLIENT_ORIGIN` exactly, and ensure both origins are same-site so `SameSite=Lax` cookies can be sent. Never put secrets in `VITE_` variables.

## Username and password rules

New usernames are normalized by trimming whitespace and converting to lowercase. They must be 4 to 32 characters and may use letters, numbers, dots, underscores and hyphens. Reserved system names cannot be registered. The registration page checks availability after a short debounce; the server validates independently and MongoDB enforces uniqueness. Availability is advisory: a concurrent registration can still claim a username first. Existing accounts with shorter or now-reserved names retain access.

Registration, password recovery and password changes accept passwords of at least 6 characters with no character-type requirements. Bcrypt accepts at most 72 UTF-8 bytes; longer passwords are rejected rather than silently truncated. Six-character passwords are easy to guess, so longer unique passwords are strongly recommended. Both availability and the existing recovery username check reveal whether a username exists. Rate limits are per process by default; use a shared store and additional abuse protection for a public deployment.

## Recovery codes

1. On registration the app creates a 256-bit random recovery code and displays it once. Copy it into a password manager or another secure place. It is not shown again after leaving the screen.
2. To reset a forgotten password, choose **Forgot password?**, enter the username, then provide the recovery code and new password. The code is immediately consumed after a successful reset; old sessions are invalidated.
3. Sign in with the new password and visit **Account settings → Recovery code**. Enter the current password to create a new code. This replaces any earlier code and is shown only once.
4. If both password and recovery code are lost, there is no self-service recovery path. Anyone holding the code and username can reset the account, so do not share it.

The database stores a SHA-256 hash of the random code, never the plaintext. Recovery requests are rate-limited. For the requested username-check workflow, the first step says when an account does not exist; this exposes username existence and should be reconsidered for a public deployment. The supplied limiter is in memory and works per process. Use a shared rate-limit store and a WAF before deploying multiple API instances.

## Migrating an earlier todo database

The prior version used a different user schema. Back up MongoDB and stop all app instances before migrating. After configuring `backend/.env`, run:

```sh
npm run migrate:users -w backend
```

The migration assigns each old user a unique generated username, preserves their password hash and todo ownership, removes obsolete account fields, and signs out all existing sessions. It prints an `old user ID → new username` mapping: save this output privately, distribute the appropriate username securely to each account owner, and retain the backup until migration is verified. Existing users sign in with the new username and their original password, then generate a recovery code in Account settings. This is a data-changing script, so test it on a restored backup first. Do not run it against a live, concurrently changing database.

## Production build and deployment

```sh
npm install
npm run build
NODE_ENV=production npm start
```

Serve `frontend/dist` over HTTPS using a web server, proxy `/api` to Express, and fall back to `index.html` for React Router routes. Express does not serve the frontend build itself. Configure trusted proxy hops accurately, MongoDB backups, environment secrets, request logging that excludes passwords and recovery codes, security monitoring, dependency updates and shared rate limiting. Perform an independent security review before production.

## Testing

```sh
npm test
TEST_MONGODB_URI=mongodb://127.0.0.1:27017 npm test
npm run build
```

The unit tests cover username rules, reserved names, frontend/backend validation parity, password validation, recovery-code format and hashing, literal search escaping, and serial IDs. The MongoDB integration suite uses a temporary database and tests username authentication, username availability and concurrent registration, single-use reset, session invalidation, recovery code rotation, access isolation, todo operations and stats. It is skipped without `TEST_MONGODB_URI`. The test database is dropped after the suite; use a disposable MongoDB instance. Also test navigation, keyboard access, console errors and responsive layouts in a browser.

See `VERIFICATION.md` for what was and was not run in the build environment.

## Project structure

```text
todo/
  backend/
    src/{config,controllers,middleware,models,routes,services,utils,validators,scripts}/
    src/{app.js,server.js}
    test/
    .env.example
    package.json
  frontend/
    src/{app,components,features,pages,services}/
    src/{App.jsx,main.jsx,index.css}
    .env.example
    index.html
    {package.json,tailwind.config.js,postcss.config.js,vite.config.js}
  .gitignore
  package.json
  README.md
  VERIFICATION.md
```

## Security design

Passwords are bcrypt-hashed with a 72-byte limit. A six-character minimum is supported as requested but is not a strong security policy. JWTs are stored in HTTP-only, SameSite=Lax cookies backed by revocable server-side sessions. A per-user session version invalidates old sessions atomically with password changes and recovery, including concurrent sessions created from old credentials. Todo operations are scoped to the authenticated user. Global serial IDs use an atomic MongoDB counter and unique index. Deletions and failed writes can leave gaps. State-changing API requests require the configured Origin. This implementation is not independently audited.
