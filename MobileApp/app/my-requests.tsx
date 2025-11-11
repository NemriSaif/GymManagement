import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { coachService } from '../services/coach';
import { CoachRequest } from '../services/coach';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS } from '../constants';

export default function MyRequestsScreen() {
  const [requests, setRequests] = useState<CoachRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();
  const { colors } = useTheme();
  const router = useRouter();

  useEffect(() => {
    if (user?.role !== 'client') {
      Alert.alert('Access Denied', 'Only clients can access this screen');
      router.back();
      return;
    }
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    try {
      const response = await coachService.getMyRequests();
      setRequests(response.data || []);
    } catch (error) {
      console.error('Error loading requests:', error);
      Alert.alert('Error', 'Failed to load requests');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    // Note: Backend doesn't support cancelling requests yet
    Alert.alert('Not Available', 'Request cancellation is not yet supported by the backend');
    // TODO: Uncomment when backend adds cancel endpoint
    // try {
    //   await coachService.cancelRequest(requestId);
    //   Alert.alert('Success', 'Request cancelled successfully');
    //   loadRequests(); // Refresh the list
    // } catch (error) {
    //   console.error('Error cancelling request:', error);
    //   Alert.alert('Error', 'Failed to cancel request');
    // }
  };

  const confirmCancel = (requestId: string) => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this hiring request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: () => handleCancelRequest(requestId),
        },
      ]
    );
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FFA500';
      case 'accepted':
        return '#4CAF50';
      case 'declined':
        return '#F44336';
      case 'cancelled':
        return '#9E9E9E';
      default:
        return '#9E9E9E';
    }
  };

  const renderRequestItem = ({ item }: { item: CoachRequest }) => (
    <View style={{
      backgroundColor: colors.background,
      marginHorizontal: 16,
      marginVertical: 8,
      borderRadius: 12,
      padding: 16,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <View style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: 12,
        }}>
          <Text style={{ color: 'white', fontSize: 18, fontWeight: 'bold' }}>
            {item.coach?.name?.charAt(0).toUpperCase() || 'C'}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, fontWeight: 'bold', color: colors.text }}>
            {item.coach?.name || 'Unknown Coach'}
          </Text>
          <Text style={{ fontSize: 14, color: COLORS.gray }}>
            {item.coach?.email}
          </Text>
        </View>
        <View style={{
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 12,
          backgroundColor: getStatusColor(item.status),
        }}>
          <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>
            {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <Text style={{ fontSize: 12, color: COLORS.gray, marginBottom: 12 }}>
        Requested: {new Date(item.requested_on).toLocaleDateString()}
      </Text>

      {item.status === 'pending' && (
        <View style={{ alignItems: 'flex-end' }}>
          <TouchableOpacity
            style={{
              backgroundColor: '#F44336',
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 8,
            }}
            onPress={() => confirmCancel(item.id)}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              Cancel Request
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {item.status !== 'pending' && (
        <View style={{ marginTop: 8 }}>
          <Text style={{ fontSize: 12, color: COLORS.gray }}>
            Status: {item.status.toUpperCase()}
          </Text>
          {/* Note: Backend doesn't include response messages or response timestamps yet */}
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }} edges={['top', 'left', 'right']}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 16, color: colors.text }}>Loading your requests...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top', 'left', 'right']}>
      <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.grayscale200 }}>
        <Text style={{ fontSize: 24, fontWeight: 'bold', color: colors.text }}>
          My Requests
        </Text>
        <Text style={{ fontSize: 16, color: COLORS.gray, marginTop: 4 }}>
          Track your coach hiring requests
        </Text>
      </View>

      {requests.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 18, color: COLORS.gray, textAlign: 'center' }}>
            No requests yet
          </Text>
          <Text style={{ fontSize: 14, color: COLORS.gray, textAlign: 'center', marginTop: 8 }}>
            Browse coaches and send hiring requests to get started
          </Text>
          <TouchableOpacity
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 24,
              paddingVertical: 12,
              borderRadius: 8,
              marginTop: 16,
            }}
            onPress={() => router.push('/coaches')}
          >
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              Browse Coaches
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={renderRequestItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </SafeAreaView>
  );
}