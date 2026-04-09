# Company Attendance System

## Features
- Daily attendance marking (Present, Absent, Late, Night shift)
- Punch attendance for all employees
- Monthly/Yearly summary reports
- Employee management
- CSV export functionality
- SQLite database (supports 150+ employees)

## Installation

### Backend Setup
```bash
cd backend
npm install
npm start
```
Server runs on http://localhost:5000

### Frontend Setup
```bash
cd frontend
npm install
npm start
```
App runs on http://localhost:3000

## Usage

1. **Manage Employees**: Add employees with name, ID, and department
2. **Daily Attendance**: Select date and punch attendance for each employee
3. **Summary Report**: Select date range (month/year) and generate detailed reports
4. **Export**: Download attendance data as CSV

## Database
SQLite database file: `backend/attendance.db`
- Automatically created on first run
- Stores employee and attendance records
