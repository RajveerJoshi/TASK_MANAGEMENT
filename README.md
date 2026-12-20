# Collaborative Task Manager (Team Kanban)

A full-stack, enterprise-grade Kanban board task management system designed with modern SaaS aesthetic, fractional indexing, optimistic drag-and-drop with rollback, and secure refresh token rotation.

---

## 📁 Project Structure

```
Task-Management-Assesment/
├── backend/    # Node.js + Express 5 + TypeScript (ESM) + MongoDB (Mongoose)
├── frontend/   # Next.js 16 (App Router) + TypeScript + MUI + Redux Toolkit + Formik
└── README.md   # Root setup guide
```

---

## ⚡ Quick Start Guide (When Extracting from ZIP)

When you receive or share this repository as a `.zip` archive (with `node_modules` omitted to save file size), follow these simple steps to run both backend and frontend:

### Step 1: Start MongoDB
Ensure MongoDB is running locally on port `27017` or have a free MongoDB Atlas connection string ready:
```bash
# Check if MongoDB is running (Linux/Ubuntu)
systemctl status mongod
```

### Step 2: Setup & Start the Backend
Open a terminal in the root directory:
```bash
cd backend

# 1. Install dependencies
npm install

# 2. Setup environment variables (copy example)
cp .env.example .env

# 3. Seed MongoDB with demo users, project & Kanban cards
npm run seed

# 4. Start backend server (runs on http://localhost:5000)
npm run dev
```

### Step 3: Setup & Start the Frontend
Open a **second** terminal window:
```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Setup environment variables
cp .env.example .env

# 3. Start Next.js development server (runs on http://localhost:3000)
npm run dev
```

### Step 4: Access the App
Open your web browser at **[http://localhost:3000](http://localhost:3000)**.
- **Pre-seeded Account**:
  - **Email**: `alex@example.com`
  - **Password**: `Password123!`
  - *(Or click **"🚀 One-Click Demo Sign In"** in the sign-in modal)*

---

## 📚 Detailed Documentation & Architecture Flows

For detailed explanations of the setup steps and execution flows, refer to the dedicated READMEs in each folder:

- **[Backend Architecture & Flow Guide (`backend/README.md`)](./backend/README.md)**:
  - Layered monolithic structure (`routes -> controllers -> services -> models`).
  - Auth flow: JWT access (`15m`) + refresh (`7d`) in `httpOnly` cookies, token rotation, and MongoDB TTL index.
  - Project membership authorization (`projectGuard`).
  - Fractional indexing for $O(1)$ reordering.
  - Soft delete pattern (`deletedAt`).
  - CSV export stream.
  - Centralized error handling & standardized response format.

- **[Frontend Architecture & Flow Guide (`frontend/README.md`)](./frontend/README.md)**:
  - Next.js App Router & MUI ThemeRegistry architecture.
  - Redux Toolkit store with domain slices (`authSlice`, `projectSlice`, `taskSlice`, `uiSlice`).
  - Formik + Yup forms with reusable field components (`FormikTextField`, `FormikSelectField`, `FormikDatePicker`, `FormikSliderField`).
  - Optimistic drag & drop with automatic rollback on network failure.
  - Transparent 401 token refresh interceptor via Axios.
  - Fully responsive layout: Desktop dock + Mobile Drawer sidebar.
