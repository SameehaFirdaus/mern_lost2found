# Lost & Found Smart Portal (MERN)

A full-stack campus lost-and-found web application built with MongoDB, Express.js, React.js (Vite), and Node.js. It supports registration-number authentication, role-based access (`student` and `admin`), item reporting with optional photo uploads, search and filtering, rule-based smart matching scores, and an activity audit log.

## 1. Project Name and Description
**Lost & Found Smart Portal** solves the problem of scattered campus item recovery by centralizing lost and found reports, highlighting potential matches with confidence scores, and keeping an audit trail of account and item actions.

## 2. Features and Functionality
- **Authentication & RBAC:** Registration and login with `bcryptjs` password hashing, JWT tokens, and `student` / `admin` role checks.
- **Item CRUD & Image Uploads:** Create, view, resolve/reopen, and delete reports with category, location, date, contact info, and `multer` file uploads served from `/uploads`.
- **Search & Filtering:** Filter items by `all`, `lost`, or `found`, and search across titles, descriptions, and locations.
- **Smart Matches:** Scores active lost vs. found pairs using category, location, and keyword overlap.
- **Activity Audit Log:** Tracks registration, login, report creation, status toggles, and deletions.

## 3. Technologies Used
- **Frontend:** React.js, Vite, CSS3
- **Backend:** Node.js, Express.js, Mongoose, Multer, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`
- **Database:** MongoDB Atlas
- **AI & Dev Tooling:** Code0 VS Code Extension (`frigga.code0`)

## 4. Application Architecture
- `backend/models/`: `User.js`, `Item.js`, `Activity.js`
- `backend/routes/`: `authRoutes.js`, `itemRoutes.js`
- `backend/server.js`: Express app setup, `/uploads` static file serving, MongoDB connection
- `frontend/src/`: `App.jsx`, `App.css`, `main.jsx`

## 5. Setup and Installation
1. Clone the repository:
   ```bash
   git clone [https://github.com/SameehaFirdaus/mern_lost2found.git](https://github.com/SameehaFirdaus/mern_lost2found.git)
   cd mern_lost2found
   ```
2. Install backend dependencies and create `backend/.env` from `backend/.env.example`:
   ```bash
   cd backend
   npm install
   ```
   Example `backend/.env` keys:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_atlas_connection_string
   JWT_SECRET=your_secret_key
   ```
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```

## 6. Instructions to Run the Application
1. Start the backend server (`backend/`):
   ```bash
   node server.js
   ```
2. Start the frontend dev server (`frontend/`):
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## 7. Screenshots or Short Demonstration
- Code0 Git Tree view: `docs/code0-git-tree.png`
- Additional UI screenshots (Login/Register, Listings, Smart Matches, Activity Log) or a short screen-recording link can be attached in the submission email or linked here.
- 

## 8. AI Development Experience
Opened `mern_lost2found` in VS Code with `frigga.code0` and used its repository views (including Git Tree) alongside manual code, API, and UI checks. The Code0 chat agent could not execute on this machine because GitHub Copilot CLI was not installed on `PATH`, so all changes and security/matching assumptions were independently verified against live API responses, MongoDB records, and browser rendering.

## 9. Code0 & Verification Tasks
1. **Auth & Role-Based Access:** Audited `authRoutes.js` and `itemRoutes.js` for password hashing, JWT verification, and owner/admin guards on `PATCH /:id/resolve` and `DELETE /:id`; verified `401` on invalid/missing tokens and authorization checks.
2. **Smart Matching Logic:** Reviewed `calculateMatchScore` weights and short/empty description handling; verified `/api/items/matches` output and ranking with paired lost and found items.
3. **Upload & Static Serving:** Checked `multer` disk storage configuration and `/uploads` static mapping in `server.js`; confirmed uploaded images render inside listing cards.
4. **Frontend Layout & CSS:** Fixed Vite styling overrides and responsive grids in `App.jsx` and `App.css`; verified all tabs after a hard refresh.

## Known Limitations
- Matching is rule-based (no external vision or LLM API).
- Local disk `/uploads` are not persistent on ephemeral free hosting.
- Rotate database credentials and use a strong production `JWT_SECRET` before deploying.
