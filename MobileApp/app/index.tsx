import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

export default function SplashScreen() {
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    console.log('Splash: isLoading =', isLoading, 'isAuthenticated =', isAuthenticated);
    
    if (!isLoading) {
      // Immediate navigation without delay for better UX
      if (isAuthenticated) {
        console.log('Splash: User authenticated, navigating to tabs');
        router.replace('/(tabs)');
      } else {
        console.log('Splash: User not authenticated, navigating to login');
        router.replace('/login');
      }
    }
  }, [isLoading, isAuthenticated]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#6842FF' }} edges={['top', 'left', 'right']}>
      <View style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <Text style={{
          fontSize: 32,
          fontWeight: 'bold',
          color: 'white',
          marginBottom: 20
        }}>
          Gym Management
        </Text>
        <Text style={{
          fontSize: 16,
          color: 'white',
          marginBottom: 40,
          textAlign: 'center',
          paddingHorizontal: 40
        }}>
          Your Personal Fitness Journey Starts Here
        </Text>
        <ActivityIndicator size="large" color="white" />
      </View>
    </SafeAreaView>
  );
}
