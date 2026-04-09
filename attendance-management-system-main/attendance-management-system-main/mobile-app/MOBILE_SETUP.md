# How to Run on Your Mobile Phone

## Step 1: Install Expo Go App
- **Android**: Download "Expo Go" from Google Play Store
- **iPhone**: Download "Expo Go" from App Store

## Step 2: Install Expo CLI on Computer
```bash
npm install -g @expo/cli
```

## Step 3: Start the App
```bash
cd mobile-app
npm install
expo start
```

## Step 4: Connect Your Phone
1. Make sure your phone and computer are on the same WiFi network
2. Open Expo Go app on your phone
3. Scan the QR code that appears in your terminal/browser

## Step 5: Update Backend URL
Your phone needs to connect to your computer's backend. 

Find your computer's IP address:
- Windows: Open Command Prompt, type `ipconfig`, look for IPv4 Address
- Example: 192.168.1.100

Update the API URL in `src/services/api.js`:
```javascript
const BASE_URL = 'http://192.168.1.100:5000/api'; // Replace with your IP
```

## That's it!
Your attendance app will now run on your phone and connect to your backend server.