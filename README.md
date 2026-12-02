# College Event Management System (BCA Semester 6)

Full-stack educational project using React, Node.js, Express and MongoDB.

## Features
- Student signup/login
- Admin login
- Browse college events
- Student event registration and My Registrations
- Admin add/edit/delete events
- Admin view event participants through API

## Requirements
Install Node.js LTS and MongoDB Community Server, or use MongoDB Atlas.

## Backend
1. Open terminal in `backend`.
2. Copy `.env.example` to `.env`.
3. If using local MongoDB, keep `MONGO_URI=mongodb://127.0.0.1:27017/college_event_db`.
   If using Atlas, replace it with your Atlas connection string.
4. Run:
   ```bash
   npm install
   npm run seed-admin
   npm run dev
   ```
5. Test `http://localhost:5000/api/health`.

Default admin login:
- Email: `admin@college.edu`
- Password: `Admin@123`

## Frontend
Open a second terminal in `frontend` and run:
```bash
npm install
npm run dev
```
Open the localhost URL Vite prints (usually `http://localhost:5173`).

Start MongoDB first, then backend, then frontend. Change the default admin password for any real use. This is a student learning project, not a production deployment.
