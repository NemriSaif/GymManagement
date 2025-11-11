# Gym Management App - Web Setup

## Running on Web

### Prerequisites
- Node.js installed
- Expo CLI installed globally: `npm install -g @expo/cli`
- Backend server running on `http://localhost:3001`

### Steps to Run

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the web version:**
   ```bash
   npm run web
   ```
   or
   ```bash
   npx expo start --web
   ```

3. **Open your browser:**
   - The app will open automatically at `http://localhost:19006`
   - Or manually navigate to the URL shown in the terminal

### Web-Specific Features

- **Responsive Design:** The app adapts to different screen sizes
- **Web Date Picker:** Uses native HTML date input instead of the mobile date picker
- **CORS Support:** Backend is configured to allow web requests in development

### API Configuration

The app automatically detects if it's running on web and uses:
- **Web:** `http://localhost:3001/api`
- **Mobile:** `http://192.168.1.184:3001/api`

### Troubleshooting

1. **Backend Connection Issues:**
   - Ensure your backend is running on `http://localhost:3001`
   - Check that CORS is properly configured

2. **Build Issues:**
   - Clear Expo cache: `npx expo start --clear`
   - Delete node_modules and reinstall: `rm -rf node_modules && npm install`

3. **Date Picker Not Working:**
   - The web version uses a native HTML date input
   - If issues persist, check browser console for errors

### Development Notes

- Web version uses `react-native-web` for compatibility
- Some mobile-specific features may behave differently on web
- AsyncStorage is automatically polyfilled for web
- Socket.IO connections work the same as on mobile

### Building for Production

To build the web version for production:

```bash
npx expo export --platform web
```

This will create a `dist` folder with the built web app.