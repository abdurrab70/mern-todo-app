# Todo — Personal Task Management App

A modern, responsive, dark-only Todo application built with the **MERN stack**. Manage your tasks through a clean React dashboard, authenticate with a username and password, and protect account recovery with a private recovery code.

## ✨ Features

- **Secure Authentication** — Username and password-based registration and sign-in.
- **Account Recovery** — Reset forgotten passwords using a private recovery code.
- **Recovery Code Rotation** — Generate a replacement recovery code from account settings.
- **Session Management** — HTTP-only cookies, server-side session revocation and a maximum of three signed-in devices per account.
- **Todo Management** — Create, view, edit, search, filter, sort and delete todos.
- **Priority Management** — Organize tasks by Low, Medium, High and Urgent priority.
- **Status Tracking** — Track Pending, In Progress and Done tasks.
- **Dashboard Statistics** — View task counts and filter todos using statistics.
- **Responsive Interface** — Compact, dark-only interface for desktop, tablet and mobile.
- **User Data Isolation** — Each user can access only their own todos.
- **Support Reports** — Submit bug reports and follow Admin replies from Account Settings.
- **Deleted Todo Recovery View** — User-deleted tasks are hidden from the user but remain available to Admin until permanently deleted.
- **Account Deletion** — Users can permanently delete their account; Admin can permanently delete regular user accounts.
- **Admin Dashboard** — Manage users, todos, deleted todos and support reports.

## 🛠️ Tech Stack

| Frontend | Backend | Database & Security |
|---|---|---|
| React | Node.js | MongoDB |
| Vite | Express.js | Mongoose |
| Tailwind CSS | REST API | JWT |
| Redux Toolkit | Server-side sessions | bcrypt |
| React Router | Cookie-based authentication | SHA-256 recovery-code hashing |

## 📋 Prerequisites

Make sure you have the following installed:

- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm 10+
- MongoDB 6+ (local installation or hosted deployment)

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/abdurrab70/mern-todo-app.git
cd todo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create environment files from the provided examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

On Windows PowerShell, you can use:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

### 4. Configure the backend

Open `backend/.env` and configure the required values:

```env
NODE_ENV=development
PORT=5000

MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_unique_secret_at_least_32_characters
CLIENT_ORIGIN=http://localhost:5173

TRUST_PROXY=0
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Never commit your `.env` files or expose your secrets.

### 5. Configure the frontend

Open `frontend/.env`.

`VITE_API_URL` is optional. Leave it empty when using the development proxy or a same-origin production reverse proxy.

For a separate API origin, configure its HTTPS URL:

```env
VITE_API_URL=http://localhost:5173/
```

Never store private credentials or secrets in frontend environment variables.

### 6. Start the application

Make sure MongoDB is running, then execute this command from the project root:

```bash
npm run dev
```

Open the application:

**http://localhost:5173**

The frontend development server proxies `/api` requests to the backend running on port `5000`.

You can also start the services independently:

```bash
npm run dev -w backend
npm run dev -w frontend
```

## 🔐 Authentication & Account Recovery

### Username rules

- Usernames are normalized by trimming whitespace and converting characters to lowercase.
- Minimum length: 4 characters.
- Maximum length: 32 characters.
- Allowed characters: letters, numbers, dots, underscores and hyphens.
- Reserved system usernames cannot be registered.
- Username availability is checked after a short debounce.
- The backend independently validates usernames, and MongoDB enforces uniqueness.

Username availability is advisory. Another user may claim a username before registration completes.

Existing accounts with shorter or newly reserved usernames retain access.

### Password rules

- Minimum password length: 6 characters.
- No mandatory character-type requirements.
- Passwords longer than 72 UTF-8 bytes are rejected because of bcrypt's input limit.
- Longer, unique passwords are strongly recommended.

### Recovery code workflow

1. During registration, the application generates a cryptographically random 256-bit recovery code.
2. The code is displayed only once. Save it in a password manager or another secure location.
3. If you forget your password, select **Forgot password?** on the sign-in page.
4. Enter your username, recovery code and new password.
5. After a successful reset, the recovery code is consumed and existing sessions are invalidated.
6. Sign in again and visit **Account settings → Recovery code**.
7. Enter your current password to generate a replacement code.

The replacement code immediately invalidates the previous one and is displayed only once.

**Important:** If both your password and recovery code are lost, there is no self-service account recovery option. Never share your recovery code.

## 🗄️ Migrating an Earlier Todo Database

The previous application version used a different user schema.

Before migrating:

- Back up your MongoDB database.
- Stop all running application instances.
- Configure `backend/.env`.
- Test the migration against a restored backup first.

Run:

```bash
npm run migrate:users -w backend
```

The migration:

- Assigns each existing user a unique generated username.
- Preserves password hashes and todo ownership.
- Removes obsolete account fields.
- Invalidates existing sessions.

The script prints an `old user ID → new username` mapping. Save this output privately and securely provide each account owner with their new username.

Keep the database backup until migration has been fully verified.

**Do not run the migration against a live database with concurrent application activity.**

## 🧪 Testing

Run the test suite:

```bash
npm test
```

To enable MongoDB integration tests, provide a disposable test database:

```bash
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/todo npm test
```

The MongoDB integration suite is skipped when `TEST_MONGODB_URI` is not configured.

### Test coverage

The unit tests cover:

- Username validation and reserved names.
- Frontend/backend validation consistency.
- Password validation.
- Recovery-code format and hashing.
- Literal search escaping.
- Serial ID generation.

The MongoDB integration tests cover:

- Username authentication and availability.
- Concurrent registration.
- Single-use password recovery.
- Session invalidation.
- Recovery-code rotation.
- User data isolation.
- Todo operations and dashboard statistics.

The integration suite uses a temporary database and drops it after completion. Always use a disposable test database.

Build the frontend:

```bash
npm run build
```

Also verify navigation, keyboard accessibility, responsive layouts and browser console errors manually.

See [VERIFICATION.md](VERIFICATION.md) for details about what was and was not executed in the build environment.

## 📦 Production Build & Deployment

Install dependencies and build the frontend:

```bash
npm install
npm run build
```

Start the backend in production mode:

```bash
NODE_ENV=production npm start
```

### Deployment requirements

- Serve `frontend/dist` over HTTPS.
- Configure your web server or reverse proxy to forward `/api` requests to Express.
- Configure React Router fallback to `index.html`.
- Set `NODE_ENV=production`.
- Set `CLIENT_ORIGIN` to the exact HTTPS frontend origin.
- Configure trusted proxy hops accurately.
- Use a dedicated MongoDB database with least-privilege credentials.
- Maintain regular MongoDB backups.
- Keep environment secrets private.
- Exclude passwords and recovery codes from request logs.
- Configure shared rate limiting and additional abuse protection for public deployments.
- Keep dependencies updated and monitor security issues.

Express does not serve the frontend build automatically. A web server or reverse proxy is required to serve the frontend.

## ⚙️ Environment Variables

### Backend

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | Application environment | `development` |
| `PORT` | Express API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `JWT_SECRET` | JWT signing secret (minimum 32 characters) | Required |
| `CLIENT_ORIGIN` | Exact frontend origin for CORS and origin validation | Required |
| `TRUST_PROXY` | Number of trusted proxy hops | `0` |

In production, authentication cookies use the Secure attribute and `CLIENT_ORIGIN` must use HTTPS.

Set `TRUST_PROXY=1` only when exactly one trusted proxy is in front of the application.

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Optional API origin. Leave empty to use the development proxy or same-origin production setup. |

When using a separate API origin, configure `CLIENT_ORIGIN` to match the frontend origin exactly. Ensure both origins are same-site so `SameSite=Lax` cookies can be sent.

## 🛡️ Security Design

Security measures implemented in this project include:

- Password hashing with bcrypt.
- A 72-byte bcrypt password input limit.
- HTTP-only, SameSite=Lax authentication cookies.
- Server-side sessions with revocation support.
- Per-user session versioning to invalidate existing sessions after password changes and recovery.
- SHA-256 hashing of recovery codes instead of storing plaintext codes.
- Cryptographically random recovery-code generation.
- MongoDB unique indexes for usernames and serial IDs.
- User-scoped Todo operations.
- Origin validation for state-changing API requests.
- Rate limiting for recovery-related requests.

### Security considerations

This implementation has not been independently audited.

The current username availability and recovery username-check workflows can reveal whether an account exists. This should be reconsidered before public deployment.

The supplied rate limiter operates in memory and is limited to a single process. Multi-instance deployments should use a shared rate-limit store and additional protection such as a Web Application Firewall (WAF).

Six-character passwords are supported as requested but are not a strong security policy. Encourage users to choose longer, unique passwords.

## 📁 Project Structure

```text
todo/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── scripts/
│   │   ├── app.js
│   │   └── server.js
│   ├── test/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── vite.config.js
│
├── .gitignore
├── package.json
├── README.md
└── VERIFICATION.md
```

## 📌 Important Notes

- Dependencies and built assets are not included in the project archive.
- A lockfile could not be generated in the original build environment.
- Run `npm install` on a network-enabled machine, review and commit the generated `package-lock.json`, then use `npm ci` for reproducible future installations.
- Failed writes and deletions can leave gaps in global serial IDs.
- Back up your database before running data-changing scripts.
- Review the security configuration before deploying to production.

---

**Todo** — A focused workspace for organizing tasks and managing your account securely.
## Password recovery by recovery phone

- Users can add or update a recovery phone number from **Account & security**. Saving it requires the current password.
- The server stores a keyed HMAC hash of the normalized number and a masked display value; it does not store the full phone number.
- Bangladesh local mobile format (`01XXXXXXXXX`) and international format (`+8801XXXXXXXXX`) normalize to the same value.
- Forgot Password asks for the username, displays the masked number, checks the full number, and then allows a new password plus confirmation.
- Phone verification issues a short-lived (10-minute), single-use reset token. A successful reset invalidates all existing sessions.
- Recovery endpoints are limited to **2 requests per 5 minutes per IP, per recovery step**. The limit is enforced on the server.
- This no-OTP method checks knowledge of a phone number; it does not prove that the person owns or controls that number. Use OTP or an independent verification channel if stronger account recovery is required.

For local setup, copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`, then fill in your own environment values. Never commit or share real `.env` files.

The current rate limiter uses the built-in in-memory store. It is appropriate for a single backend instance; if the API is scaled to multiple instances, configure a shared rate-limit store (for example Redis) so the 5-minute / 2-attempt limit is consistent across instances.
