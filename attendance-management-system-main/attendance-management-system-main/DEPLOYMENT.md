# Deployment Guide

## Option 1: Deploy on Local Network (Recommended for Office)

### Backend Setup
1. Find your computer's IP address:
   ```
   ipconfig
   ```
   Look for IPv4 Address (e.g., 192.168.1.100)

2. Update backend server.js to listen on all interfaces:
   - Change `localhost` to `0.0.0.0`

3. Start backend:
   ```
   cd backend
   npm start
   ```

### Frontend Setup
1. Create `.env` file in frontend folder:
   ```
   REACT_APP_API_URL=http://YOUR_IP:5000/api
   ```
   Replace YOUR_IP with your computer's IP

2. Build frontend:
   ```
   cd frontend
   npm run build
   ```

3. Serve the build folder using any static server or configure backend to serve it

### Access from Other Devices
- Open browser on any device connected to same WiFi
- Go to: `http://YOUR_IP:3000`

## Option 2: Deploy on Cloud (Render/Railway/Heroku)

### Backend on Render
1. Push code to GitHub
2. Go to render.com → New Web Service
3. Connect GitHub repo
4. Set:
   - Build Command: `cd backend && npm install`
   - Start Command: `cd backend && npm start`
   - Add environment variables if needed

### Frontend on Render/Netlify/Vercel
1. Go to netlify.com or vercel.com
2. Connect GitHub repo
3. Set:
   - Build Command: `cd frontend && npm run build`
   - Publish Directory: `frontend/build`
   - Environment Variable: `REACT_APP_API_URL=https://your-backend-url.com/api`

## Option 3: Deploy Everything on Single Server

1. Build frontend:
   ```
   cd frontend
   npm run build
   ```

2. Copy build folder to backend:
   ```
   xcopy frontend\build backend\public /E /I
   ```

3. Update backend server.js to serve static files

4. Deploy backend to any hosting service

## Database Backup
- Copy `backend/attendance.db` file regularly for backup
- Store in safe location
