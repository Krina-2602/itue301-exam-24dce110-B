# SwiftParcel Courier Booking & Tracking System

**Student:** 24DCE110 | **Batch:** B | **Course:** ITUE301 (Set A)

## Project Structure
- `/frontend` — React + Vite frontend
- `/backend` — Express.js + Mongoose REST API

## Backend Setup & Run
```bash
cd backend
npm install
# Copy .env.example to .env and configure MONGO_URI, JWT_SECRET, PORT
npm start
```

## Frontend Setup & Run
```bash
cd frontend
npm install
# Copy .env.example to .env and configure VITE_API_URL
npm run dev
```

## MongoDB Setup
Start a local MongoDB instance (or configure a MongoDB Atlas connection string), copy `backend/.env.example` to `backend/.env`, and fill in `MONGO_URI`, `JWT_SECRET`, and `PORT`.
