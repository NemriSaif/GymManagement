# Platform-Specific Code Fix

## Issue Fixed: `window.addEventListener is not a function`

### Problem:
The error occurred because `window.addEventListener` is a **web-only API** and doesn't exist in React Native (iOS/Android). The code was trying to add global error handlers for Metro symbolication issues but wasn't checking the platform first.

### Error Message:
```
ERROR Warning: TypeError: window.addEventListener is not a function (it is undefined)
```

## Changes Made:

### 1. **Added Platform Import**
**File:** `MobileApp/app/_layout.tsx`

Added `Platform` to React Native imports:
```tsx
import { View, Text, StyleSheet, Platform } from 'react-native';
```

### 2. **Added Platform Check for Window Event Listeners**
Wrapped the `window.addEventListener` calls with a platform check:

```tsx
export default function RootLayout() {
  useEffect(() => {
    // Only add global error handlers on web platform
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      // Global error handlers to prevent Metro symbolication crashes
      const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
        // ... handler code
      };

      const handleError = (event: ErrorEvent) => {
        // ... handler code
      };

      // Add global error handlers (WEB ONLY)
      window.addEventListener('unhandledrejection', handleUnhandledRejection);
      window.addEventListener('error', handleError);

      // Cleanup
      return () => {
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        window.removeEventListener('error', handleError);
      };
    }
  }, []);
  // ... rest of code
}
```

### 3. **Fixed LoadingScreen Component**
Changed from web-only `<div>` to React Native `<View>`:

**Before:**
```tsx
<div style={{ display: 'flex', ... }}>
  Loading...
</div>
```

**After:**
```tsx
<View style={{ flex: 1, ... }}>
  <Text style={{ color: '#fff', fontSize: 18 }}>Loading...</Text>
</View>
```

## Why This Matters:

### Platform Differences:
| API/Component | Web | iOS/Android |
|---------------|-----|-------------|
| `window` | ✅ Available | ❌ Undefined |
| `window.addEventListener` | ✅ Works | ❌ Not a function |
| `<div>`, `<span>` | ✅ Works | ❌ Invalid |
| `<View>`, `<Text>` | ✅ Works | ✅ Works |
| `Platform.OS` | Returns `'web'` | Returns `'ios'` or `'android'` |

## Best Practices Applied:

1. **Always check platform** before using platform-specific APIs
2. **Use `Platform.OS`** to conditionally run code
3. **Use React Native components** (`View`, `Text`) instead of HTML elements for cross-platform compatibility
4. **Guard `window` access** with `typeof window !== 'undefined'`

## Result:
✅ Error is now fixed
✅ App works on both web and mobile platforms
✅ Metro error handlers only run on web (where they're needed)
✅ Loading screen works on all platforms

## Testing:
- ✅ Android: No `window.addEventListener` error
- ✅ iOS: No `window.addEventListener` error
- ✅ Web: Metro error suppression still works

## Related Files:
- `MobileApp/app/_layout.tsx` - Root layout with platform checks
- `MobileApp/contexts/AuthContext.tsx` - Uses React Native AsyncStorage (cross-platform)
- `MobileApp/services/api.ts` - Uses fetch API (cross-platform)
