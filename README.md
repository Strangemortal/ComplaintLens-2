# ComplaintLens

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) complaint management and analytics platform. ComplaintLens enables users to submit, track, and manage complaints with role-based access control, automated AI-assisted categorization/insights, activity logging, and real-time analytics.

---

## Features and Functionality

- **Authentication & Role-Based Access**:
  - User registration and login with JWT authentication and `bcryptjs` password hashing.
  - Protected routes and role-based permissions (`user`, `admin` / staff).
- **Complaint Management**:
  - Submit new complaints with title, description, category, and priority.
  - View, filter, and search complaints in a structured dashboard.
  - Detailed complaint view with status updates, comments/activity timeline, and AI-assisted analysis.
- **Analytics & Reporting**:
  - Dedicated analytics page summarizing complaint volume, status distribution, and resolution metrics.
- **User & System Management**:
  - Admin user management page (`Users`) and account `Settings`.
  - Activity tracking service logging key complaint and user actions.
- **Validation & Error Handling**:
  - Request payload validation using `zod` middleware on the backend.
  - Centralized Express error handling middleware and client-side Axios interceptors.

---

## Technologies Used

### Frontend (`client/`)
- **React 19** & **React Router DOM 7**
- **Vite 8** (build tool & dev server)
- **Tailwind CSS 4** (styling)
- **Axios** (HTTP client)
- **Lucide React** (icons)

### Backend (`server/`)
- **Node.js** & **Express 5**
- **MongoDB** & **Mongoose 9**
- **JSON Web Tokens (`jsonwebtoken`)** & **`bcryptjs`** (authentication)
- **Zod 4** (schema validation)
- **CORS** & **dotenv**

---

## Application Architecture

```text
ComplaintLens-MERN/
├── client/                  # React + Vite frontend
│   ├── public/
│   └── src/
│       ├── api/             # Axios instance & API helpers
│       ├── components/      # Reusable UI components (Layout, Badges)
│       ├── context/         # AuthContext for global auth state
│       └── pages/           # Dashboard, Complaints, ComplaintDetails, Analytics, Users, Settings, Login, Register
├── server/                  # Node.js + Express backend
│   └── src/
│       ├── config/          # MongoDB connection (db.js)
│       ├── controllers/     # Route handlers (auth, complaint, user)
│       ├── middleware/      # Auth, error handling, Zod validation
│       ├── models/          # Mongoose schemas (User, Complaint, Activity)
│       ├── routes/          # Express route definitions
│       ├── services/        # Business logic (activity.service, ai.service)
│       ├── validators/      # Zod request schemas
│       └── server.js        # Express app entry point
└── package.json             # Root scripts for running client and server
```

---

## Setup and Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** (local instance or MongoDB Atlas connection string)
- **npm**

### 1. Clone the Repository
```bash
git clone https://github.com/Strangemortal/ComplaintLens-2.git
cd ComplaintLens-2
```

### 2. Install Dependencies
Install dependencies for both `server` and `client`:
```bash
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables
Create a `.env` file in `server/` (if not already present):
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/complaintlens
JWT_SECRET=your_jwt_secret_key
```

---

## Instructions to Run the Application

### Run Backend Server
```bash
npm run server
```
The API server will start on `http://localhost:5000` (or the `PORT` configured in `server/.env`).

### Run Frontend Client
In a separate terminal:
```bash
npm run client
```
The React app will be available at `http://localhost:5173`.

### Build & Lint Frontend
```bash
npm run build
npm run lint
```

---

## Screenshots / Demonstration

### Application Views
![Screenshot 1](./ss/Screenshot%202026-12-16%20000636.png)

![Screenshot 2](./ss/Screenshot%202026-12-16%20000720.png)

![Screenshot 3](./ss/Screenshot%202026-12-16%20001341.png)

![Screenshot 4](./ss/Screenshot%202026-12-16%20001418.png)

---

## AI Development Experience (Code0)

During development, the **Code0 VS Code Extension** (`frigga.code0`) was used to assist with architecture, implementation, debugging, and verification:

1. **Backend API & Zod Validation Setup**
   - *How Code0 helped*: Assisted in structuring Express routes, controllers, and Zod validation middleware (`server/src/validators/schemas.js` and `validate.middleware.js`).
   - *Independent verification*: Verified request/response payloads, status codes, and error messages for invalid inputs.
   - *Outcome*: Clean, consistent validation across auth, complaint, and user endpoints.

2. **MongoDB Schema & Activity Logging Integration**
   - *How Code0 helped*: Helped design Mongoose models (`User`, `Complaint`, `Activity`) and wire `activity.service.js` to record state changes.
   - *Independent verification*: Checked schema references, required fields, and enum values against controller logic.
   - *Outcome*: Reliable persistence of complaints and audit trail entries.

3. **React Frontend Pages & Auth Context**
   - *How Code0 helped*: Assisted in building `AuthContext.jsx`, Axios interceptors (`client/src/api/axios.js`), and core pages (`Dashboard.jsx`, `Complaints.jsx`, `ComplaintDetails.jsx`).
   - *Independent verification*: Tested navigation flows, token persistence, and ran `npm run build` and `npm run lint` to ensure zero build or lint errors.
   - *Outcome*: Responsive, maintainable React UI connected to the Express API.

4. **Debugging & Error Handling**
   - *How Code0 helped*: Helped trace and standardize error responses through `error.middleware.js` and frontend error states.
   - *Independent verification*: Reviewed edge cases such as unauthorized access and missing resources.
   - *Outcome*: Predictable error handling across both client and server.

---

## Known Limitations

- Automated unit/integration test suites are not yet configured (`server/package.json` test script is a placeholder).
- Requires a running MongoDB instance configured via `MONGO_URI` in `server/.env`.
