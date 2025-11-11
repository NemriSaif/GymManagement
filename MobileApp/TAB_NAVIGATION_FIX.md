# Tab Navigation & SafeArea Fixes

## Issues Fixed

### 1. **SafeArea Not Respecting All Edges**
**Problem:** Home page only protected the top edge, causing content to bleed into unsafe areas on notched devices.

**Fix:** Updated `SafeAreaView` edges:
```tsx
// Before
<SafeAreaView edges={['top']}>

// After  
<SafeAreaView edges={['top', 'left', 'right']}>
```

---

### 2. **All Tabs Visible to All Users**
**Problem:** Navigation bar showed 8 tabs to everyone:
- home / messages / discover / bookings / mycourses / hire / requests / profile

**Expected Behavior:**
- **Clients** should see: Home / Discover / Bookings / Hire (4 tabs)
- **Coaches** should see: Home / Discover / My Courses / Requests (4 tabs)

**Fix:** Added role-based conditional rendering using `href: null`:

```tsx
// CLIENT ONLY - Bookings
<Tabs.Screen
  name="bookings"
  options={{
    href: isClient ? '/bookings' : null, // Hide from coaches
    // ... rest of options
  }}
/>

// COACH ONLY - My Courses  
<Tabs.Screen
  name="mycourses"
  options={{
    href: isCoach ? '/mycourses' : null, // Hide from clients
    // ... rest of options
  }}
/>
```

---

### 3. **Messages & Profile in Tab Bar**
**Problem:** Messages and Profile took up space in the tab bar, making it crowded.

**Solution:** Moved to header as action icons, hidden from tab bar:

```tsx
// Hide from tab bar
<Tabs.Screen
  name="messages"
  options={{
    href: null, // Not visible in tab bar
  }}
/>

<Tabs.Screen
  name="profile"
  options={{
    href: null, // Not visible in tab bar
  }}
/>
```

---

## New Navigation Structure

### Client Navigation Bar (4 tabs):
```
┌─────────┬──────────┬──────────┬──────────┐
│  Home   │ Discover │ Bookings │   Hire   │
│   🏠    │    🔍    │    📦    │    👤    │
└─────────┴──────────┴──────────┴──────────┘
```

### Coach Navigation Bar (4 tabs):
```
┌─────────┬──────────┬────────────┬──────────┐
│  Home   │ Discover │ My Courses │ Requests │
│   🏠    │    🔍    │     📚     │    📧    │
└─────────┴──────────┴────────────┴──────────┘
```

### Header Actions (All Users):
```
┌────────────────────────────────────────────┐
│ 👤 User              📧 Messages  👤 Profile│
│ Good Morning👋                              │
│ John Doe                                    │
└────────────────────────────────────────────┘
```

---

## Files Modified

### 1. **`app/(tabs)/_layout.tsx`**
Changes:
- Added role detection: `const isCoach = user?.role === 'coach'`
- Added conditional `href` to hide tabs based on role
- Changed tab width from `/8` to `/5` (4 visible tabs instead of 8)
- Moved Messages and Profile to hidden tabs (`href: null`)

### 2. **`app/(tabs)/index.tsx`**
Changes:
- Updated `SafeAreaView` edges to `['top', 'left', 'right']`
- Changed header right icons:
  - Removed: Notifications bell, Bookmark icon
  - Added: Messages icon → `/messages`
  - Added: Profile icon → `/(tabs)/profile`

---

## Tab Visibility Matrix

| Tab | Client | Coach | Location |
|-----|--------|-------|----------|
| **Home** | ✅ | ✅ | Tab Bar |
| **Discover** | ✅ | ✅ | Tab Bar |
| **Bookings** | ✅ | ❌ | Tab Bar |
| **My Courses** | ❌ | ✅ | Tab Bar |
| **Hire** | ✅ | ❌ | Tab Bar |
| **Requests** | ❌ | ✅ | Tab Bar |
| **Messages** | ✅ | ✅ | Header Icon |
| **Profile** | ✅ | ✅ | Header Icon |

---

## Benefits

✅ **Cleaner UI** - Only 4 relevant tabs visible  
✅ **Role-based** - Clients see client features, coaches see coach features  
✅ **Better UX** - Quick access to Messages and Profile from any tab  
✅ **Safe areas** - Content doesn't bleed into notches/rounded corners  
✅ **Scalable** - Easy to add more role-specific features  

---

## Testing Checklist

### As Client:
- [ ] See 4 tabs: Home, Discover, Bookings, Hire
- [ ] Don't see: My Courses, Requests
- [ ] Can access Messages from header
- [ ] Can access Profile from header
- [ ] Content respects safe areas

### As Coach:
- [ ] See 4 tabs: Home, Discover, My Courses, Requests
- [ ] Don't see: Bookings, Hire
- [ ] Can access Messages from header
- [ ] Can access Profile from header
- [ ] Content respects safe areas

### Both Roles:
- [ ] No content bleeding into notches
- [ ] Tab bar not overcrowded
- [ ] Icons clearly visible
- [ ] Navigation smooth and intuitive

---

## Code Patterns Used

### Conditional Tab Visibility:
```tsx
options={{
  href: condition ? '/route' : null,
}}
```

### Role Detection:
```tsx
const isCoach = user?.role === 'coach';
const isClient = user?.role === 'client';
```

### SafeArea Configuration:
```tsx
<SafeAreaView edges={['top', 'left', 'right']}>
```

---

## Future Enhancements

Consider adding:
- Badge on Messages icon for unread count
- Badge on Requests icon for pending requests (coaches)
- Notification bell back to header with badge
- Admin role with different tab structure
