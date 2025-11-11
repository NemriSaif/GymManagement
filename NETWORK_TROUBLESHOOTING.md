# Network Troubleshooting Guide

## Issue: Mobile App Can't Connect to Backend (Network Request Failed)

### ✅ Confirmed Working:
- Backend is running on `http://192.168.1.184:3001`
- Postman can connect and login successfully
- Mobile app configured to use `http://192.168.1.184:3001/api`

### ❌ Problem:
- Mobile app shows: `Network request failed`
- App can't reach backend even though credentials are correct

---

## 🔍 Diagnosis Steps:

### Step 1: Verify Backend is Listening on All Interfaces

**Check your backend server.js:**
The backend should listen on `0.0.0.0` (all interfaces), not just `localhost`/`127.0.0.1`.

Open a PowerShell terminal and run:
```powershell
cd C:\Users\itsme\Desktop\Stage\Backend
# Check what's in your server startup code
```

### Step 2: Test Backend Accessibility from Another Device

From your **phone's browser** (not Expo app), try to access:
```
http://192.168.1.184:3001/api
```

**Expected:** Should see API response or error message
**If you get:** "Can't reach this page" or timeout → Firewall is blocking

---

## 🔥 Most Likely Issue: Windows Firewall

Windows Firewall is probably blocking incoming connections on port 3001 from your phone.

### Quick Fix - Allow Node.js Through Firewall:

#### Option 1: Using PowerShell (Recommended)
Run PowerShell **as Administrator** and execute:

```powershell
# Allow Node.js through Windows Firewall
New-NetFirewallRule -DisplayName "Node.js Server" -Direction Inbound -Program "C:\Program Files\nodejs\node.exe" -Action Allow

# Or allow specific port
New-NetFirewallRule -DisplayName "Backend Port 3001" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow
```

#### Option 2: Using Windows Firewall GUI
1. Open **Windows Defender Firewall**
2. Click **Advanced settings**
3. Click **Inbound Rules** → **New Rule**
4. Select **Port** → Click Next
5. Select **TCP** → Specific local ports: **3001**
6. Select **Allow the connection**
7. Check all profiles (Domain, Private, Public)
8. Name it "Backend API Port 3001"

---

## 🔧 Backend Server Configuration

### Check if Backend Listens on 0.0.0.0

Your `Backend/server.js` should have:

```javascript
const PORT = process.env.PORT || 3001;
const HOST = '0.0.0.0'; // Important! Listen on all interfaces

server.listen(PORT, HOST, () => {
  console.log(`🚀 Server running on http://${HOST}:${PORT}`);
});
```

**NOT this:**
```javascript
server.listen(PORT, 'localhost', () => { // ❌ This only allows local connections
  console.log(`Server running on http://localhost:${PORT}`);
});
```

---

## ✅ Verification Steps:

### 1. Test from Phone Browser
On your phone, open browser and go to:
```
http://192.168.1.184:3001/api
```

- **Success:** You see JSON response or API message
- **Fail:** Page doesn't load → Firewall issue

### 2. Test from Another PC on Same Network
If you have another computer on the same WiFi:
```
http://192.168.1.184:3001/api
```

### 3. Check Expo DevTools
When you start the mobile app, you should see:
```
LOG  Attempting login with: <your-email>
LOG  API URL: http://192.168.1.184:3001/api/auth/login
```

---

## 🎯 Quick Diagnostic Commands

Run these in PowerShell to check your setup:

```powershell
# 1. Verify your IP address
ipconfig | Select-String "IPv4"

# 2. Check if port 3001 is listening
netstat -ano | Select-String "3001"

# 3. Check firewall rules for port 3001
Get-NetFirewallRule | Where-Object {$_.DisplayName -like "*3001*"}

# 4. Test from localhost (should work)
curl http://localhost:3001/api

# 5. Test from IP address (might fail if firewall blocks it)
curl http://192.168.1.184:3001/api
```

---

## 🔐 Android-Specific Issues

### Clear Text Traffic (Android 9+)
Android blocks HTTP (non-HTTPS) by default. We already configured this in `app.json`:

```json
"networkSecurityConfig": {
  "domain": ["192.168.1.184", "localhost", "10.0.2.2"]
}
```

But you may need to add a network security config file.

### Create: `MobileApp/android/app/src/main/res/xml/network_security_config.xml`
```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">192.168.1.184</domain>
        <domain includeSubdomains="true">localhost</domain>
        <domain includeSubdomains="true">10.0.2.2</domain>
    </domain-config>
</network-security-config>
```

---

## 🚨 Most Common Solutions (Try in Order):

### 1. **Allow Windows Firewall** ⭐ (Most likely fix)
```powershell
# Run as Administrator
New-NetFirewallRule -DisplayName "Backend Port 3001" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow
```

### 2. **Restart Backend with 0.0.0.0**
Make sure backend listens on all interfaces, then restart:
```powershell
cd C:\Users\itsme\Desktop\Stage\Backend
npm start
```

### 3. **Restart Mobile App**
```powershell
cd C:\Users\itsme\Desktop\Stage\MobileApp
npm start -- --clear
```

### 4. **Test from Phone Browser First**
Before using the app, verify in phone browser:
```
http://192.168.1.184:3001/api
```

### 5. **Check Same WiFi Network**
- PC and Phone must be on same WiFi
- Guest networks often isolate devices

---

## 📝 After Fixing:

Once you can access the backend from your phone's browser, the app should work!

Expected logs:
```
LOG  API URL: http://192.168.1.184:3001/api/auth/login
LOG  Login successful
LOG  User logged in as client: <your-email>
```

No more "Network request failed" errors! ✅
