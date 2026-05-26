# BHCMS — Barangay Health Center Management System

A web-based health center management system for barangay-level healthcare services.

## Tech Stack

- **Frontend:** React + Vite + TailwindCSS
- **Backend:** Node.js + Express
- **Database:** MySQL

## Project Structure

```
├── backend/            # Express API server
│   ├── src/
│   │   ├── configs/    # Database configuration
│   │   ├── controllers/# Route handlers
│   │   ├── models/     # MySQL table models
│   │   └── routes/     # API route definitions
│   ├── uploads/        # Uploaded files (medicine images)
│   └── server.js       # Entry point
├── frontend/           # React SPA
│   ├── src/
│   │   ├── components/ # Reusable UI components (ErrorBoundary, NotificationBell)
│   │   ├── layouts/
│   │   │   ├── admin/  # Admin layout (AdminLayout)
│   │   │   └── main/   # User layout (DashboardLayout, MainContainer)
│   │   ├── pages/      # Page components (auth, user, admin)
│   │   ├── routes/     # Route guards (PrivateRoutes)
│   │   └── services/   # API service helpers
│   └── index.html
├── .gitignore
├── package.json        # Root workspace scripts
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v18+)
- MySQL running locally

### 1. Install Dependencies

```bash
npm run install:all
```

Or install individually:

```bash
npm run install:backend
npm run install:frontend
```

### 2. Configure Environment

Create `backend/.env`:

```
HOST=localhost
USER=root
PASSWORD=
PORT=3306
DATABASE=bhcms
SERVER_PORT=3000
```

### 3. Run the App

**Backend** (runs on port 3000):

```bash
npm run dev:backend
```

**Frontend** (runs on port 5173):

```bash
npm run dev:frontend
```

### 4. Open in Browser

- **User Portal:** http://localhost:5173/login
- **Admin Portal:** http://localhost:5173/admin/login

## Database

All tables are **auto-created** on backend startup:

- `users` — registered user accounts
- `appointments` — patient appointments
- `residents` — barangay resident records
- `medicines` — medicine inventory
- `services` — health center services
- `notifications` — system notifications
