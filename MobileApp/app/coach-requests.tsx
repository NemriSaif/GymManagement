import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, ActivityIndicator, RefreshControl, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS } from '../constants';
import { coachService, CoachRequest } from '../services/coach';

export default function CoachRequestsScreen() {
  const { colors, dark } = useTheme();
  const { user } = useAuth();
  const router = useRouter();
  const [requests, setRequests] = useState<CoachRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.role !== 'coach') {
      Alert.alert('Access Denied', 'Only coaches can access this screen');
      router.back();
      return;
    }
    loadRequests();
  }, [user]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const response = await coachService.getCoachRequests();
      if (response.success) {
        setRequests(response.data || []);
      }
    } catch (error) {
      console.error('Error loading coach requests:', error);
      Alert.alert('Error', 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRequests();
    setRefreshing(false);
  };

  const handleRespondToRequest = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      const response = await coachService.respondToRequest(requestId, status);
      if (response.success) {
        Alert.alert(
          'Success',
          `Request ${status === 'accepted' ? 'accepted' : 'rejected'} successfully`
        );
        loadRequests();
      } else {
        Alert.alert('Error', response.message || 'Failed to respond to request');
      }
    } catch (error) {
      console.error('Error responding to request:', error);
      Alert.alert('Error', 'Failed to respond to request');
    }
  };

  const confirmResponse = (requestId: string, status: 'accepted' | 'rejected') => {
    Alert.alert(
      'Confirm',
      `Are you sure you want to ${status === 'accepted' ? 'accept' : 'reject'} this request?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: () => handleRespondToRequest(requestId, status),
        },
      ]
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending':
        return { 
          bg: 'rgba(255, 165, 0, 0.15)', 
          text: '#FF8C00', 
          icon: 'hourglass-outline' as const,
          border: '#FFB84D'
        };
      case 'accepted':
        return { 
          bg: 'rgba(16, 185, 129, 0.15)', 
          text: '#10B981', 
          icon: 'checkmark-circle' as const,
          border: '#34D399'
        };
      case 'rejected':
        return { 
          bg: 'rgba(239, 68, 68, 0.15)', 
          text: '#EF4444', 
          icon: 'close-circle' as const,
          border: '#F87171'
        };
      default:
        return { 
          bg: 'rgba(156, 163, 175, 0.15)', 
          text: '#6B7280', 
          icon: 'help-circle' as const,
          border: '#9CA3AF'
        };
    }
  };

  const renderRequestItem = ({ item }: { item: CoachRequest }) => {
    const statusStyle = getStatusStyle(item.status);
    const textColor = dark ? COLORS.white : COLORS.greyscale900;
    const subtextColor = dark ? COLORS.gray3 : COLORS.gray;
    const cardBg = dark ? COLORS.dark2 : COLORS.white;

    // Debug log
    console.log('Rendering request for client:', item.client?.name, 'Avatar URL:', item.client?.avatar);

    return (
      <View style={[styles.requestCard, { backgroundColor: cardBg }]}>
        {/* Header with Avatar */}
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            {item.client?.avatar ? (
              <Image 
                source={{ uri: item.client.avatar }} 
                style={styles.avatar}
                resizeMode="cover"
                onError={(error) => {
                  console.log('Image load error for client:', item.client?.name, 'URL:', item.client?.avatar);
                }}
              />
            ) : (
              <View style={[styles.avatar, { backgroundColor: COLORS.primary }]}>
                <Text style={styles.avatarText}>
                  {item.client?.name?.charAt(0).toUpperCase() || 'U'}
                </Text>
              </View>
            )}
            <View style={[styles.statusIndicator, { backgroundColor: statusStyle.text }]} />
          </View>
          
          <View style={styles.clientInfo}>
            <Text style={[styles.clientName, { color: textColor }]}>
              {item.client?.name || 'Unknown Client'}
            </Text>
            <View style={styles.emailRow}>
              <Ionicons name="mail" size={12} color={subtextColor} />
              <Text style={[styles.clientEmail, { color: subtextColor }]} numberOfLines={1}>
                {item.client?.email || 'No email'}
              </Text>
            </View>
          </View>

          <View style={[styles.statusPill, { backgroundColor: statusStyle.bg, borderColor: statusStyle.border }]}>
            <Ionicons name={statusStyle.icon} size={12} color={statusStyle.text} />
            <Text style={[styles.statusPillText, { color: statusStyle.text }]}>
              {item.status}
            </Text>
          </View>
        </View>

        {/* Date Info */}
        <View style={styles.dateContainer}>
          <View style={[styles.datePill, { backgroundColor: dark ? COLORS.dark3 : COLORS.grayscale100 }]}>
            <Ionicons name="calendar" size={14} color={subtextColor} />
            <Text style={[styles.dateText, { color: subtextColor }]}>
              {new Date(item.requested_on).toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: 'numeric'
              })}
            </Text>
          </View>
        </View>

        {/* Action Buttons for Pending */}
        {item.status === 'pending' && (
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => confirmResponse(item.id, 'accepted')}
            >
              <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
              <Text style={styles.acceptButtonText}>Accept</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={() => confirmResponse(item.id, 'rejected')}
            >
              <Ionicons name="close-circle" size={20} color="#EF4444" />
              <Text style={styles.rejectButtonText}>Decline</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Status Message for Accepted/Rejected */}
        {item.status !== 'pending' && (
          <View style={[styles.statusMessage, { backgroundColor: statusStyle.bg }]}>
            <Ionicons name={statusStyle.icon} size={16} color={statusStyle.text} />
            <Text style={[styles.statusMessageText, { color: statusStyle.text }]}>
              You {item.status} this request
            </Text>
          </View>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading requests...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const borderColor = dark ? '#374151' : '#e5e7eb';
  const textColor = dark ? '#ffffff' : '#111827';
  const subtextColor = dark ? '#9ca3af' : '#6b7280';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <View style={[styles.header, { borderBottomColor: borderColor }]}>
        <View>
          <Text style={[styles.headerTitle, { color: textColor }]}>Hiring Requests</Text>
          <Text style={[styles.headerSubtitle, { color: subtextColor }]}>
            Manage your hiring requests
          </Text>
        </View>
        <View style={[styles.iconCircle, { backgroundColor: dark ? '#374151' : '#f3f4f6' }]}>
          <Ionicons name="people" size={24} color="#3b82f6" />
        </View>
      </View>

      {requests.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={[styles.emptyIconCircle, { backgroundColor: dark ? '#374151' : '#f3f4f6' }]}>
            <Ionicons name="mail-open-outline" size={48} color={subtextColor} />
          </View>
          <Text style={[styles.emptyTitle, { color: textColor }]}>No requests yet</Text>
          <Text style={[styles.emptySubtitle, { color: subtextColor }]}>
            When clients send you hiring requests, they'll appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={renderRequestItem}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3b82f6']} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  requestCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  statusIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  clientInfo: {
    flex: 1,
    marginLeft: 16,
    marginTop: 4,
  },
  clientName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clientEmail: {
    fontSize: 13,
    flex: 1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dateContainer: {
    marginBottom: 16,
  },
  datePill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 8,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '500',
  },
  actionContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  rejectButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#EF4444',
  },
  rejectButtonText: {
    color: '#EF4444',
    fontSize: 15,
    fontWeight: '700',
  },
  statusMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  statusMessageText: {
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});
