@'
# Lost & Found Smart Portal (MERN)

A full-stack campus lost-and-found web application built with MongoDB, Express.js, React.js (Vite), and Node.js. Supports registration-number login, role-based access (`student` / `admin`), item reporting with optional photo uploads, search/filtering, rule-based smart matching scores, and an activity audit log.

## Features & Functionality
- Authentication & RBAC (`bcryptjs`, JWT, `student` and `admin` roles)
- Lost & Found item CRUD with `multer` image uploads (`/uploads`)
- Search and filter by `all`, `lost`, or `found`
- Smart Matches tab scoring active lost vs. found items by category, location, and keywords
- Activity Log auditing auth, report, status, and delete actions

## Technologies Used
- **Frontend:** React.js, Vite, CSS3
- **Backend:** Node.js, Express.js, Mongoose, Multer, `bcryptjs`, `jsonwebtoken`, `dotenv`, `cors`
- **Database:** MongoDB Atlas
- **AI Tooling:** Code0 VS Code Extension (`frigga.code0`)

## Application Architecture
- `backend/models/`: `User.js`, `Item.js`, `Activity.js`
- `backend/routes/`: `authRoutes.js`, `itemRoutes.js`
- `backend/server.js`: Express setup, static `/uploads` serving, MongoDB connection
- `frontend/src/`: `App.jsx`, `App.css`, `main.jsx`

## Setup & Installation
1. Clone the repository:
   ```bash
   git clone [https://github.com/SameehaFirdaus/mern_lost2found.git](https://github.com/SameehaFirdaus/mern_lost2found.git)
   cd mern_lost2found