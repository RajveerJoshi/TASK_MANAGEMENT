# Task Manager Backend API

Backend RESTful API service built with **Node.js**, **Express 5**, **TypeScript** (ESM), and **MongoDB (Mongoose)**.

---

## 🚀 Setup & Installation Instructions (From ZIP)

When you receive this project as a ZIP archive without `node_modules`, follow these exact steps to set up and run the backend:

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended). Check with `node -v`.
- **npm**: v9+ (included with Node.js).
- **MongoDB**: A running local instance of MongoDB (port `27017`) or a free MongoDB Atlas connection URI. Check local MongoDB status with `mongod --version` or `systemctl status mongod`.

---

### 2. Install Dependencies
Open your terminal, navigate to the `backend` directory, and install all required packages:
```bash
cd backend
npm install
```

---

### 3. Configure Environment Variables
Create a `.env` file in the `backend/` directory by copying the provided `.env.example`:
```bash
cp .env.example .env
```

Ensure your `.env` contains the required keys:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskmanager
CLIENT_URL=http://localhost:3000
JWT_ACCESS_SECRET=super_secret_jwt_access_key_12345
JWT_REFRESH_SECRET=super_secret_jwt_refresh_key_67890
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES_DAYS=7
```
*(If you are using MongoDB Atlas, simply replace `MONGO_URI` with your Atlas connection string).*

---

### 4. Seed Database with Initial Data
Run the database seed script to populate demo users, an active project, and all Kanban tasks matching the reference UI:
```bash
npm run seed
```

**Pre-seeded Demo Account:**
- **Email:** `alex@example.com`
- **Password:** `Password123!`
- **Role:** `admin` / Project Owner

---

### 5. Run the Server
- **Development Mode** (with automatic hot-reloading via `tsx`):
  ```bash
  npm run dev
  ```
  The server will start listening at: **`http://localhost:5000`**

- **Type-Check**:
  ```bash
  npm run typecheck
  ```

- **Production Build** (compiles bundled ESM code into `dist/app.js` using `esbuild`):
  ```bash
  npm run build
  npm start
  ```

---

## 🏛️ Architecture & Backend Flow

The backend follows a strict **Layered Monolithic Architecture**:
```
Client Request
      │
      ▼
 Express App (src/app.ts)  ──>  [Helmet, CORS, Morgan, express.json, cookieParser]
      │
      ▼
 Router Layer (src/routes/)
      │
      ├─► Validate Middleware (src/middlewares/validate.ts - Joi Schema)
      ├─► Auth Middleware (src/middlewares/authMiddleware.ts - Cookie/JWT Verification)
      └─► Project Guard (src/middlewares/projectGuard.ts - Membership & Role Authorization)
      │
      ▼
 Controller Layer (src/controllers/)  ──>  [Async request unwrap, status & header handling]
      │
      ▼
 Service Layer (src/services/)        ──>  [Business logic, token rotation, fractional calculations, CSV generation]
      │
      ▼
 Model Layer (src/models/)            ──>  [Mongoose schemas, validation, DB indexes, TTL indexes]
      │
      ▼
 MongoDB Database
```

### 1. Request Lifecycle & Global Middleware (`src/app.ts`)
- **Security & Headers**: `helmet` configures secure HTTP headers with cross-origin resource policy.
- **CORS**: Configured with `credentials: true` and origin set to `CLIENT_URL` (`http://localhost:3000`), allowing secure cookie exchange.
- **Logging**: `morgan('dev')` logs incoming HTTP methods, paths, status codes, and latency.
- **Parsing**: `express.json()`, `express.urlencoded()`, and `cookie-parser()` parse incoming JSON payloads and HTTP cookies.
- **Routing**: All API routes are namespaced under the `/api/v1` prefix.
- **Error Handling**: Any thrown error or unhandled promise is routed to `errorHandler.ts`.

### 2. Authentication & Refresh Token Rotation Flow
1. **Login / Register**:
   - Password is encrypted using `bcryptjs` with 12 salt rounds.
   - Upon authentication, an **Access Token** (valid for 15 minutes) and a **Refresh Token** (valid for 7 days) are generated.
   - The Refresh Token is deterministically hashed using SHA-256 and saved in MongoDB (`RefreshToken` model) with a unique `sessionId` and a MongoDB **TTL Index** on `expiresAt` (expired tokens are automatically garbage-collected by MongoDB).
   - Both tokens are sent to the client as **`httpOnly`**, **`secure`**, **`sameSite`** cookies, preventing XSS-based token theft.
2. **Access Token Verification (`authMiddleware.ts`)**:
   - Inspects `req.cookies.accessToken` or the `Authorization: Bearer <token>` header.
   - Verifies the signature and payload (`sub: userId`, `role`).
   - Attaches `req.user = { id, role }` to the request.
3. **Refresh Token Rotation (`authService.ts`)**:
   - When the access token expires, client hits `/api/v1/auth/refresh`.
   - The service verifies the refresh token and checks the stored hash in MongoDB.
   - **Reuse Detection**: If the hash in the DB doesn't match the presented token (potential token replay attack), the session is revoked immediately.
   - On valid refresh: A **new** access token AND a **new** refresh token are signed, the session record in MongoDB is rotated with the new token hash, and new cookies are set.

### 3. Project Membership Authorization (`projectGuard.ts`)
- Per the requirements, every project and task route is guarded by `projectGuard`.
- Extracts `projectId` from request params, query, or body.
- Queries MongoDB to ensure the authenticated user (`req.user.id`) is either the project owner or listed in `project.members`.
- Supports role enforcement (e.g., only `owner` or `admin` can delete projects or add new members).

### 4. Fractional Indexing for O(1) Kanban Reordering (`fractionalIndex.ts`)
- Rather than re-indexing every task in a column when a card moves, tasks use a fractional numeric `order` field.
- **Moving to top**: `nextOrder / 2`
- **Moving to bottom**: `prevOrder + 1000`
- **Moving between two cards**: `(prevOrder + nextOrder) / 2`
- Result: Moving tasks is an $O(1)$ database update on only the single dragged card.

### 5. Soft Delete Pattern
- Tasks are soft deleted by populating `deletedAt: new Date()`.
- Standard task queries filter for `{ deletedAt: null }`.
- Tasks can be restored at any time via `POST /api/v1/tasks/:taskId/restore`.

### 6. CSV Export Stream (`csv.ts`)
- `GET /api/v1/projects/:projectId/tasks/export-csv` queries the project's active tasks (applying any active status, tag, or date filters).
- Generates an RFC 4180-compliant CSV string with escaped fields (commas, newlines, quotes).
- Streams the result with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="tasks.csv"`.

### 7. Unified API Response Structure
- **Success Format**:
  ```json
  {
    "success": true,
    "data": { ... },
    "meta": { ... }
  }
  ```
- **Error Format**:
  ```json
  {
    "success": false,
    "error": {
      "code": "BAD_REQUEST",
      "message": "Validation failed in request body",
      "details": [ ... ]
    }
  }
  ```

---

## 📋 API Endpoints Reference

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/register` | Register new user account | No |
| POST | `/login` | Authenticate and receive httpOnly cookies | No |
| POST | `/refresh` | Rotate access & refresh tokens | Yes (via cookie) |
| POST | `/logout` | Invalidate session & clear cookies | Yes |
| GET | `/me` | Get current authenticated user profile | Yes |

### Projects (`/api/v1/projects`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| GET | `/` | List projects where user is owner or member | Yes |
| POST | `/` | Create a new project workspace | Yes |
| GET | `/:projectId` | Get project details and members | Yes (`projectGuard`) |
| PATCH | `/:projectId` | Update project name or description | Yes (`admin`/`owner`) |
| DELETE | `/:projectId` | Delete project and associated tasks | Yes (`owner`) |
| POST | `/:projectId/members` | Invite/add a member by email | Yes (`admin`/`owner`) |
| DELETE | `/:projectId/members/:memberId` | Remove member from project | Yes (`admin`/`owner`) |
| GET | `/:projectId/tasks/export-csv` | Download tasks formatted as CSV | Yes (`projectGuard`) |

### Tasks (`/api/v1/tasks`)
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| GET | `/?projectId=...` | List active tasks with filters (tag, status, dates, search) | Yes (`projectGuard`) |
| POST | `/` | Create a new task card | Yes (`projectGuard`) |
| GET | `/:taskId` | Get task details by ID | Yes (`projectGuard`) |
| PATCH | `/:taskId` | Update title, tag, assignees, progress, due date | Yes (`projectGuard`) |
| PATCH | `/:taskId/move` | Reorder task or move across Kanban columns | Yes (`projectGuard`) |
| DELETE | `/:taskId` | Soft delete task (`deletedAt`) | Yes (`projectGuard`) |
| POST | `/:taskId/restore` | Restore soft-deleted task | Yes (`projectGuard`) |
