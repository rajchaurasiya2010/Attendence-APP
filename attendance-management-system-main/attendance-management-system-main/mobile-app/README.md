# Attendance Mobile App

React Native mobile app for daily attendance management.

## Setup

1. Install dependencies:
```bash
npm install
```

2. For Android development:
```bash
npx react-native run-android
```

3. For iOS development:
```bash
npx react-native run-ios
```

## Features

- Daily attendance marking for all employees
- Date selection
- Real-time status updates (Present, Absent, Late, Night shift)
- Clean mobile interface

## Backend Connection

Make sure your backend server is running on `http://localhost:5000` before using the mobile app.

For Android emulator, you may need to use `http://10.0.2.2:5000` instead of localhost.

## Usage

1. Select date using the date picker
2. Mark attendance for each employee by tapping status buttons
3. Changes are saved automatically to the backend