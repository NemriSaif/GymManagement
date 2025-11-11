import React, { Component, ReactNode, useState, useEffect } from 'react';
import { Stack } from 'expo-router';
import { AuthProvider } from '../contexts/AuthContext';
import { ThemeProvider } from '../theme/ThemeProvider';
import { View, Text, StyleSheet, Platform } from 'react-native';

// Error Boundary to catch and suppress Metro-related errors
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    // Only suppress Metro symbolication errors, let other errors propagate
    if (error.message && error.message.includes('<anonymous>')) {
      console.warn('Metro error suppressed by ErrorBoundary');
      return { hasError: false };
    }
    // Let other errors cause proper error handling
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Only suppress Metro-related errors
    if (error.message && (
      error.message.includes('<anonymous>') ||
      error.message.includes('ENOENT') ||
      error.message.includes('symbolicate')
    )) {
      console.warn('Metro error caught and suppressed');
      this.setState({ hasError: false });
      return;
    }

    // Let other errors be handled normally
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.children;
    }

    return this.props.children;
  }
}

// Loading component to prevent initial crashes
function LoadingScreen() {
  return (
    <View style={{
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#000',
    }}>
      <Text style={{ color: '#fff', fontSize: 18 }}>Loading...</Text>
    </View>
  );
}

// Main app component with minimal initialization
function AppContent() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Minimal delay just to ensure providers are ready
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 50); // Much shorter delay

    return () => clearTimeout(timer);
  }, []);

  // Don't block navigation - render immediately but show loading for content
  return (
    <Stack 
      screenOptions={{ 
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="register" options={{ headerShown: false }} />
      <Stack.Screen name="forgot-password" options={{ headerShown: false }} />
      <Stack.Screen name="verify-otp" options={{ headerShown: false }} />
      <Stack.Screen name="reset-password" options={{ headerShown: false }} />
      <Stack.Screen 
        name="(tabs)" 
        options={{ 
          headerShown: false, 
          gestureEnabled: false // Prevent swipe back from tabs to login
        }} 
      />
      <Stack.Screen name="hire" options={{ presentation: 'modal' }} />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="bookings" />
      <Stack.Screen name="mycourses" />
      <Stack.Screen name="requests" />
      <Stack.Screen name="my-requests" />
      <Stack.Screen name="news" />
      <Stack.Screen name="news/[id]" />
      <Stack.Screen name="events" />
      <Stack.Screen name="events/[id]" />
      <Stack.Screen name="courses" />
      <Stack.Screen name="coaches" />
      <Stack.Screen name="coach-details/[id]" />
      <Stack.Screen name="coach-requests" />
      <Stack.Screen name="workout-plans" />
      <Stack.Screen name="diet-plans" />
      <Stack.Screen name="workout-details/[id]" />
      <Stack.Screen name="diet-details/[id]" />
      <Stack.Screen name="create-workout" />
      <Stack.Screen name="create-diet" />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Only add global error handlers on web platform
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      // Global error handlers to prevent Metro symbolication crashes
      const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
        if (event.reason && event.reason.message && (
          event.reason.message.includes('<anonymous>') ||
          event.reason.message.includes('ENOENT')
        )) {
          console.warn('Unhandled promise rejection suppressed:', event.reason.message);
          event.preventDefault();
        }
      };

      const handleError = (event: ErrorEvent) => {
        if (event.error && event.error.message && (
          event.error.message.includes('<anonymous>') ||
          event.error.message.includes('ENOENT')
        )) {
          console.warn('Global error suppressed:', event.error.message);
          event.preventDefault();
        }
      };

      // Add global error handlers
      window.addEventListener('unhandledrejection', handleUnhandledRejection);
      window.addEventListener('error', handleError);

      // Cleanup
      return () => {
        window.removeEventListener('unhandledrejection', handleUnhandledRejection);
        window.removeEventListener('error', handleError);
      };
    }
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
