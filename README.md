# Student Attendance Management System
Beginner starter project: React + Vite frontend, Express backend, and optional MongoDB persistence.

## Requirements
Install Node.js LTS from https://nodejs.org/en/download

## Run backend
Open Command Prompt in this folder:
    cd backend
    npm install
    npm run dev

Without MONGO_URI the backend runs in demo mode using in-memory sample data (resets when server restarts).
To use MongoDB, create backend/.env based on .env.example and set MONGO_URI.

## Run frontend
Open a SECOND Command Prompt in this folder:
    cd frontend
    npm install
    npm run dev
Open the localhost URL shown by Vite, usually http://localhost:5173.

Test the student list, add-student form, mark attendance, and attendance records. Verify features before describing them as implemented in your report.
