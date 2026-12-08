# Todo — Personal Task Management App

A responsive dark-mode MERN Todo application with username authentication, account recovery, session management, user-specific tasks and an Admin dashboard.

## ✨ Features

- **Secure Authentication** — Username and password registration/sign-in.
- **Account Recovery** — Recover access using a recovery code or configured recovery phone.
- **Recovery Code Rotation** — Generate a replacement recovery code from account settings.
- **Session Management** — HTTP-only cookies, server-side session revocation and a maximum of three signed-in devices per account.
- **Todo Management** — Create, view, edit, search, filter, sort and delete todos.
- **Priority Management** — Low, Medium, High and Urgent priorities.
- **Status Tracking** — Pending, In Progress and Done.
- **Dashboard Statistics** — Task counts and filtered todo views.
- **Responsive Interface** — Dark interface for desktop, tablet and mobile.
- **User Data Isolation** — Users can access only their own todos.
- **Support Reports** — Submit reports and follow Admin replies from Account Settings.
- **Deleted Todo View** — User-deleted tasks remain visible to Admin until permanently deleted.
- **Account Deletion** — Users can permanently delete their own account; Admin can permanently delete regular user accounts.
- **Admin Dashboard** — Manage users, todos, deleted todos and support reports.

## 🛠️ Tech Stack

| Frontend | Backend | Database & Security |
|---|---|---|
| React 18 | Node.js | MongoDB |
| Vite | Express.js | Mongoose |
| Tailwind CSS | REST API | JWT |
| Redux Toolkit | Server-side sessions | bcrypt |
| React Router | Cookie-based authentication | SHA-256 recovery-code hashing |

## 📁 Project Structure

Frontend and backend are independent applications. Install dependencies, run scripts, build and deploy them from their own folders. **There is no root-level package installation or build command.**

```text
Mern-Todo-App/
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
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── vercel.json
│
├── .gitignore
├── README.md
└── VERIFICATION.md
```

## 📋 Prerequisites

- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm 10+
- MongoDB 6+ (local installation or hosted deployment)

## 🚀 Local Development

### 1. Configure the backend

Open a terminal:

```bash
cd backend
npm install
```

Create `backend/.env` from `backend/.env.example`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the values:

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_unique_secret_at_least_32_characters
CLIENT_ORIGIN=http://localhost:5173
TRUST_PROXY=0
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Start the backend:

```bash
npm run dev
```

The API runs on `http://localhost:5000`.

### 2. Configure the frontend

Open a **second terminal**:

```bash
cd frontend
npm install
```

Create `frontend/.env` from `frontend/.env.example`.

PowerShell:

```powershell
Copy-Item .env.example .env
```

Local example:

```env
VITE_API_URL=http://localhost:5000
```

`VITE_API_URL` is the backend origin only; the frontend appends `/api` automatically. Never put private credentials or secrets in frontend environment variables.

Start the frontend:

```bash
npm run dev
```

Open **http://localhost:5173**.

### 3. Build the frontend

Run from the frontend folder:

```bash
cd frontend
npm run build
```

The production files are generated in `frontend/dist`.

### 4. Run backend tests

Run from the backend folder:

```bash
cd backend
npm test
```

To enable MongoDB integration tests, set `TEST_MONGODB_URI` to a disposable test database before running the tests. The integration suite is skipped when it is not configured. The suite uses a temporary database and drops it after completion; never point it at production data.

## 🔐 Authentication & Account Recovery

### Username rules

- Usernames are normalized by trimming whitespace and converting characters to lowercase.
- Minimum length: 4 characters.
- Maximum length: 32 characters.
- Allowed characters: letters, numbers, dots, underscores and hyphens.
- Reserved system usernames cannot be registered.
- Username availability is checked after a short debounce.
- The backend independently validates usernames, and MongoDB enforces uniqueness.

Username availability is advisory. Another user may claim a username before registration completes. Existing accounts with shorter or newly reserved usernames retain access.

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

### Recovery phone

- Users can add or update a recovery phone number from **Account & Security**. Saving it requires the current password.
- The server stores a keyed HMAC hash of the normalized number and a masked display value; it does not store the full phone number.
- Bangladesh local mobile format (`01XXXXXXXXX`) and international format (`+8801XXXXXXXXX`) normalize to the same value.
- Forgot Password asks for the username, displays the masked number, checks the full number, and then allows a new password plus confirmation.
- Phone verification issues a short-lived (10-minute), single-use reset token. A successful reset invalidates all existing sessions.
- Recovery endpoints are limited to 2 requests per 5 minutes per IP, per recovery step. The limit is enforced on the server.
- This no-OTP method checks knowledge of a phone number; it does not prove that the person owns or controls that number. Use OTP or an independent verification channel if stronger account recovery is required.

## 🗄️ Migrating an Earlier Todo Database

The previous application version used a different user schema.

Before migrating:

- Back up your MongoDB database.
- Stop all running application instances.
- Configure `backend/.env`.
- Test the migration against a restored backup first.

Run the migration from the backend folder:

```bash
cd backend
npm run migrate:users
```

The migration:

- Assigns each existing user a unique generated username.
- Preserves password hashes and todo ownership.
- Removes obsolete account fields.
- Invalidates existing sessions.

The script prints an `old user ID → new username` mapping. Save this output privately and securely provide each account owner with their new username.

Keep the database backup until migration has been fully verified.

**Do not run the migration against a live database with concurrent application activity.**

## 📦 Separate Production Deployment

Deploy the frontend and backend as two independent services. Do not run `npm install` from the repository root.

### Frontend — Vercel

Configure the Vercel project:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Install Command | `npm install` |
| Build Command | `npm run build` |
| Output Directory | `dist` |

Add this environment variable in Vercel:

```env
VITE_API_URL=https://your-backend-domain
```

Use the backend origin only, without adding `/api`.

### Backend — Render

Create a Web Service and configure:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Configure these environment variables in Render:

```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_connection_string
JWT_SECRET=your_unique_secret_at_least_32_characters
CLIENT_ORIGIN=https://your-frontend-domain
TRUST_PROXY=1
```

Use the exact frontend origin for `CLIENT_ORIGIN`. Set `TRUST_PROXY` to match the number of trusted proxy hops in front of the backend. Keep all backend secrets in Render, never in the frontend.

### Deployment notes

- The frontend is a Vite static site; the backend is an Express API.
- `frontend/vercel.json` provides the React Router fallback for Vercel.
- The backend exposes a health endpoint at `/api/health`.
- Use HTTPS for both production services.
- Use a dedicated MongoDB database with least-privilege credentials.
- Maintain regular MongoDB backups.
- Exclude passwords and recovery codes from request logs.
- The supplied rate limiter uses an in-memory store and is limited to one backend process. Multi-instance deployments should use a shared rate-limit store and additional abuse protection.
- Keep dependencies updated and review security issues.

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

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend origin, for example `http://localhost:5000`; `/api` is appended by the API client. |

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
- Origin validation for state-changing browser requests.
- Rate limiting for recovery-related requests.

### Security considerations

This implementation has not been independently audited.

The current username availability and recovery username-check workflows can reveal whether an account exists. This should be reconsidered before public deployment.

The supplied rate limiter operates in memory and is limited to a single process. Multi-instance deployments should use a shared rate-limit store and additional protection such as a Web Application Firewall (WAF).

Six-character passwords are supported as requested but are not a strong security policy. Encourage users to choose longer, unique passwords.

## 📌 Important Notes

- Frontend and backend dependencies are managed independently. Each folder has its own `package.json`.
- Run `npm install` separately inside `frontend` and `backend`; do not install dependencies at the root.
- Each application can be built, tested and deployed independently.
- Back up your database before running data-changing scripts.
- Review the security configuration before deploying to production.

---

**Todo** — A focused workspace for organizing tasks and managing your account securely.
