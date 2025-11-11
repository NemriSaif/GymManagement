import { Redirect } from 'expo-router';
import { Image, Platform, Text, View } from 'react-native';
import { Tabs } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, FONTS, icons, SIZES } from '../../constants';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TabLayout() {
  const { isLoading, isAuthenticated, user } = useAuth();
  const { dark } = useTheme();
  const insets = useSafeAreaInsets(); // Get safe area insets

  // Show loading state while checking authentication
  if (isLoading) {
    return null;
  }

  // Redirect to login if not authenticated - but only do this once, not repeatedly
  // The root _layout.tsx should handle authentication redirects
  // if (!isAuthenticated) {
  //   return <Redirect href="/login" />;
  // }

  // Determine user role
  const isCoach = user?.role === 'coach';
  const isClient = user?.role === 'client';

  // Common tabs for both clients and coaches
  const isWeb = Platform.OS === 'web';
  
  return (
    <Tabs
      initialRouteName="index"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: isWeb ? false : Platform.OS !== 'ios',
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          right: 0,
          left: 0,
          elevation: 0,
          height: 60 + insets.bottom, // Base height + bottom inset (Android nav buttons)
          backgroundColor: dark ? COLORS.dark1 : COLORS.white,
          paddingBottom: insets.bottom, // Respect Android navigation buttons
          borderTopWidth: 1,
          borderTopColor: dark ? COLORS.dark3 : COLORS.grayscale200,
        },
      }}
    >
      {/* Home - Visible to ALL */}
      <Tabs.Screen
        name="index"
        options={{
          title: '',
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <View style={{ alignItems: 'center', paddingTop: 16, width: SIZES.width / 5 }}>
              <Image
                source={focused ? icons.home : icons.home2Outline}
                resizeMode="contain"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
                }}
              />
              <Text style={{
                ...FONTS.body4,
                color: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
              }}>Home</Text>
            </View>
          ),
        }}
      />

      {/* Discover - Visible to ALL */}
      <Tabs.Screen
        name="discover"
        options={{
          title: '',
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <View style={{ alignItems: 'center', paddingTop: 16, width: SIZES.width / 5 }}>
              <Image
                source={focused ? icons.explore : icons.exploreOutline}
                resizeMode="contain"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
                }}
              />
              <Text style={{
                ...FONTS.body4,
                color: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
              }}>Discover</Text>
            </View>
          ),
        }}
      />

      {/* Bookings - CLIENT ONLY */}
      <Tabs.Screen
        name="bookings"
        options={{
          title: '',
          href: isClient ? undefined : null, // Show to clients only
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <View style={{ alignItems: 'center', paddingTop: 16, width: SIZES.width / 5 }}>
              <Image
                source={focused ? icons.box : icons.exploreOutline}
                resizeMode="contain"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
                }}
              />
              <Text style={{
                ...FONTS.body4,
                color: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
              }}>Bookings</Text>
            </View>
          ),
        }}
      />

      {/* My Courses - COACH ONLY */}
      <Tabs.Screen
        name="mycourses"
        options={{
          title: '',
          href: isCoach ? undefined : null, // Show to coaches only
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <View style={{ alignItems: 'center', paddingTop: 16, width: SIZES.width / 5 }}>
              <Image
                source={focused ? icons.bookmark : icons.bookmarkOutline}
                resizeMode="contain"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
                }}
              />
              <Text style={{
                ...FONTS.body4,
                color: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
              }}>My Courses</Text>
            </View>
          ),
        }}
      />

      {/* Hire - CLIENT ONLY */}
      <Tabs.Screen
        name="hire"
        options={{
          title: '',
          href: isClient ? undefined : null, // Show to clients only
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <View style={{ alignItems: 'center', paddingTop: 16, width: SIZES.width / 5 }}>
              <Image
                source={focused ? icons.user : icons.userOutline}
                resizeMode="contain"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
                }}
              />
              <Text style={{
                ...FONTS.body4,
                color: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
              }}>Hire</Text>
            </View>
          ),
        }}
      />

      {/* Requests - COACH ONLY */}
      <Tabs.Screen
        name="requests"
        options={{
          title: '',
          href: isCoach ? undefined : null, // Show to coaches only
          tabBarIcon: ({ focused }: { focused: boolean }) => (
            <View style={{ alignItems: 'center', paddingTop: 16, width: SIZES.width / 5 }}>
              <Image
                source={focused ? icons.email : icons.email}
                resizeMode="contain"
                style={{
                  width: 24,
                  height: 24,
                  tintColor: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
                }}
              />
              <Text style={{
                ...FONTS.body4,
                color: focused ? COLORS.primary : dark ? COLORS.gray3 : COLORS.gray3,
              }}>Requests</Text>
            </View>
          ),
        }}
      />

      {/* Messages - Hidden from tab bar, accessible from header */}
      <Tabs.Screen
        name="messages"
        options={{
          href: null, // Hide from tab bar
        }}
      />

      {/* Profile - Hidden from tab bar, accessible from header */}
      <Tabs.Screen
        name="profile"
        options={{
          href: null, // Hide from tab bar
        }}
      />
    </Tabs>
  );
}
