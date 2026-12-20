# Task Manager Frontend Application

A modern, responsive Kanban board client built with **Next.js 16 (App Router)**, **TypeScript**, **Material UI (MUI)**, **Redux Toolkit**, and **Formik (+ Yup)**.

---

## 🚀 Setup & Installation Instructions (From ZIP)

When you receive this project as a ZIP archive without `node_modules`, follow these exact steps to set up and run the frontend:

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher (v20+ recommended). Check with `node -v`.
- **npm**: v9+ (included with Node.js).
- **Backend API**: Ensure the backend server is running on `http://localhost:5000` (see `backend/README.md`).

---

### 2. Install Dependencies
Open your terminal, navigate to the `frontend` directory, and install all dependencies:
```bash
cd frontend
npm install
```

---

### 3. Configure Environment Variables
Create a `.env` file in the `frontend/` directory (or verify it exists):
```bash
cp .env.example .env
```

Ensure your `.env` contains:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

---

### 4. Run the Development Server
Start the Next.js development server with Turbopack:
```bash
npm run dev
```

Open your browser at: **`http://localhost:3000`**

- The app will automatically connect to the backend at `http://localhost:5000/api/v1`.
- If you ran `npm run seed` in the backend, you can sign in with:
  - **Email:** `alex@example.com`
  - **Password:** `Password123!`
  - *Or simply click **"🚀 One-Click Demo Sign In"** in the Sign In modal.*

---

### 5. Production Build & Type-Check
- **Build Production Bundle** (Turbopack + Next.js build):
  ```bash
  npm run build
  ```
- **Start Production Server**:
  ```bash
  npm start
  ```

---

## 🏛️ Architecture & Frontend Flow

The application is structured into modular layers adhering to strict pairing conventions:

```
src/
├── api/             # Axios instance & typed endpoint services (authApi, projectApi, taskApi)
├── app/             # Next.js App Router (layout.tsx, page.tsx, globals.css)
├── components/
│   ├── common/      # Reusable Formik fields (FormikTextField, FormikSelectField, FormikDatePicker, FormikSliderField) & GlobalSnackbar
│   ├── kanban/      # KanbanBoard, KanbanColumn, TaskCard
│   ├── layout/      # Sidebar (Desktop dock + Mobile Drawer), TopHeader, TabsHeader
│   └── modals/      # TaskModal, ProjectModal, MemberModal, AuthModal
├── store/           # Redux Toolkit (store.ts, typed hooks, slices/)
│   └── slices/      # authSlice, projectSlice, taskSlice, uiSlice
├── theme/           # MUI custom theme, palette, typography, and client ThemeRegistry
└── types/           # Shared TypeScript interfaces (Task, Project, User, etc.)
```

---

### 1. App Initialization & Provider Flow (`src/theme/ThemeRegistry.tsx`)
Next.js App Router root layout ([`layout.tsx`](file:///home/rajveer-joshi/Development/Task-Management-Assesment/frontend/src/app/layout.tsx)) wraps the tree with [`ThemeRegistry.tsx`](file:///home/rajveer-joshi/Development/Task-Management-Assesment/frontend/src/theme/ThemeRegistry.tsx):
- **Redux Provider**: Mounts the global Redux store (`store.ts`).
- **MUI ThemeProvider & CssBaseline**: Injects the customized soft-palette theme (matching the reference screenshot: deep purple primary `#5E48E8`, card radius 14px, modern font hierarchy).
- **LocalizationProvider**: Injects `AdapterDayjs` for date pickers across the app.

---

### 2. Application Boot & Data Flow (`src/app/page.tsx`)
When the main Kanban page mounts:
1. Dispatches `fetchCurrentUser()`:
   - Queries `GET /api/v1/auth/me`.
   - If the user has a valid `httpOnly` cookie session, it populates `auth.user` and marks `auth.isAuthenticated = true`.
2. Dispatches `fetchProjects()`:
   - Queries `GET /api/v1/projects` to list projects where the user is an owner or member.
   - Automatically selects the first active project if none was selected.
3. Automatically triggers `fetchTasks({ projectId: activeProject.id })`:
   - Retrieves active tasks for that project and distributes them into their respective Kanban columns.

---

### 3. Redux Toolkit Domain Architecture (`src/store/`)
The application state is segregated into single-responsibility domain slices:
- **`authSlice`**: Handles user identity, current profile, authentication status, and async thunks (`loginUser`, `registerUser`, `logoutUser`, `fetchCurrentUser`).
- **`projectSlice`**: Manages workspaces, active workspace selection, project creation, and team member invitations (`addMemberThunk`).
- **`taskSlice`**: Manages the tasks list, query filters (search keyword, tags, dates), CSV export triggering, and the **optimistic drag-and-drop state**.
- **`uiSlice`**: Controls mobile drawer toggle, active view tabs (`Overview`, `Lists`, `Board`, `Timeline`, `Files`), modal open/close states, and toast notifications (`GlobalSnackbar`).
- **Typed Hooks**: Exported `useAppDispatch()` and `useAppSelector()` prevent runtime typing bugs and eliminate `any`.

---

### 4. Transparent 401 Refresh Token Interceptor (`src/api/axiosClient.ts`)
All API interactions pass through the centralized Axios client:
- Configured with `withCredentials: true` so the browser sends `httpOnly` cookies with every request.
- **Automatic Token Refresh**:
  - If any API request returns a `401 Unauthorized` status (e.g., access token expired after 15m):
  - The request is intercepted and placed into a promise queue (`failedQueue`).
  - The client automatically issues a background request to `POST /api/v1/auth/refresh`.
  - The backend validates the refresh cookie, rotates both tokens, and updates the session in MongoDB.
  - Upon success, the failed requests in the queue are automatically retried with zero interruption to the user.
  - If the refresh token itself has expired or been revoked, the queue rejects and the user is prompted to sign in.

---

### 5. Optimistic Drag & Drop with Instant Rollback (`KanbanBoard.tsx` & `taskSlice.ts`)
Dragging cards between columns or reordering within a column uses `@hello-pangea/dnd`:
1. **User Drops Card**:
   - The destination column and drop index are evaluated.
   - A fractional order value is computed based on the adjacent cards in the target column (`orderBetween`).
2. **Optimistic UI Update**:
   - `moveTaskWithRollback` immediately dispatches `optimisticMove`.
   - `taskSlice` stores a snapshot clone (`state.backupTasks = [...state.tasks]`) and updates the card's `status` and `order` in memory.
   - The card instantly renders in its new location with **zero latency or UI freezing**.
3. **Background Sync & Rollback**:
   - The client asynchronously dispatches `PATCH /api/v1/tasks/:taskId/move` with `{ status, order, prevOrder, nextOrder }`.
   - **If the network or server fails**: Redux immediately dispatches `rollbackMove()`, which reverts `state.tasks` back to the pre-drag snapshot and displays an error toast notification.

---

### 6. Forms with Formik & Yup Validation
All forms strictly utilize Formik and Yup validation schemas with modular reusable form field components:
- [`FormikTextField.tsx`](file:///home/rajveer-joshi/Development/Task-Management-Assesment/frontend/src/components/common/FormikTextField.tsx): Outlined MUI text input bound to Formik's `useField`.
- [`FormikSelectField.tsx`](file:///home/rajveer-joshi/Development/Task-Management-Assesment/frontend/src/components/common/FormikSelectField.tsx): Typed MUI select dropdown with helper text.
- [`FormikDatePicker.tsx`](file:///home/rajveer-joshi/Development/Task-Management-Assesment/frontend/src/components/common/FormikDatePicker.tsx): Integrates MUI DatePicker with Dayjs serialization.
- [`FormikSliderField.tsx`](file:///home/rajveer-joshi/Development/Task-Management-Assesment/frontend/src/components/common/FormikSliderField.tsx): Smooth percentage progress slider (0% to 100%).

---

### 7. Responsive Mobile Layout
- **Desktop**: A slim 72px icon dock on the left, displaying active navigation indicator, team shortcuts, user avatar, and 1-click logout button.
- **Mobile (< 900px)**: The sidebar automatically transforms into a slide-out MUI `Drawer`, accessible from the top-left hamburger menu.
- **Header Actions**: Top bar features a dedicated **Logout** / **Sign In** button, date range filter picker, RFC 4180 CSV export download button, and a quick `+ Add Task` modal launcher.
