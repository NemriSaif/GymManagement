import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS } from '../constants';
import PageErrorBoundary from '../components/PageErrorBoundary';
import { coachService, Coach, CoachRequest } from '../services/coach';
import { useAuth } from '../contexts/AuthContext';

function HireScreenContent() {
  const { colors, dark } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'coaches' | 'requests'>('coaches');
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [myRequests, setMyRequests] = useState<CoachRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const backgroundColor = colors?.background || '#ffffff';
  const textColor = dark ? COLORS.white : COLORS.greyscale900;
  const cardColor = dark ? COLORS.greyScale800 : COLORS.white;

  useEffect(() => {
    if (activeTab === 'coaches') {
      loadCoaches();
    } else {
      loadMyRequests();
    }
  }, [activeTab]);

  const loadCoaches = async () => {
    setLoading(true);
    try {
      const response = await coachService.getAllCoaches();
      if (response.success) {
        setCoaches(response.data);
      }
    } catch (error) {
      console.error('Error loading coaches:', error);
      Alert.alert('Error', 'Failed to load coaches');
    } finally {
      setLoading(false);
    }
  };

  const loadMyRequests = async () => {
    setLoading(true);
    try {
      console.log('Loading my requests for user:', user?.id);
      console.log('User object:', user);
      const response = await coachService.getMyRequests();
      console.log('My requests API response:', response);
      if (response.success) {
        console.log('Requests data:', response.data);
        console.log('Number of requests:', response.data?.length || 0);
        setMyRequests(response.data);
      } else {
        console.log('API call failed:', response);
        setMyRequests([]);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
      console.error('Error details:', error.message);
      Alert.alert('Error', `Failed to load requests: ${error.message}`);
      setMyRequests([]);
    } finally {
      setLoading(false);
    }
  };

  const handleHireCoach = async (coachId: string) => {
    try {
      const response = await coachService.sendHiringRequest(coachId);
      if (response.success) {
        Alert.alert('Success', 'Hiring request sent successfully!');
        // Refresh coaches list to update UI
        loadCoaches();
      }
    } catch (error: any) {
      console.error('Error sending request:', error);
      Alert.alert('Error', error.message || 'Failed to send hiring request');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return COLORS.greeen;
      case 'rejected': return COLORS.red;
      case 'pending': return COLORS.warning;
      default: return COLORS.greyscale600;
    }
  };

  const renderCoachesTab = () => (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <Text style={[styles.title, { color: textColor }]}>
        Available Coaches
      </Text>

      {coaches.length === 0 && !loading ? (
        <View style={styles.center}>
          <Text style={[styles.messageText, { color: textColor }]}>
            No coaches available at the moment
          </Text>
        </View>
      ) : (
        coaches.map((coach) => (
          <View key={coach.id} style={[styles.coachCard, { backgroundColor: cardColor }]}>
            <View style={styles.coachInfo}>
              <Text style={[styles.coachName, { color: textColor }]}>
                {coach.name || 'Coach'}
              </Text>
              <Text style={[styles.coachEmail, { color: COLORS.greyscale600 }]}>
                {coach.email}
              </Text>
              {coach.phone_number && (
                <Text style={[styles.coachPhone, { color: COLORS.greyscale600 }]}>
                  {coach.phone_number}
                </Text>
              )}
            </View>
            <TouchableOpacity
              style={[styles.hireButton, { backgroundColor: COLORS.primary }]}
              onPress={() => handleHireCoach(coach.id)}
            >
              <Text style={[styles.hireButtonText, { color: COLORS.white }]}>
                Hire
              </Text>
            </TouchableOpacity>
          </View>
        ))
      )}
    </ScrollView>
  );

  const renderRequestsTab = () => (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <Text style={[styles.title, { color: textColor }]}>
        My Requests
      </Text>

      {myRequests.length === 0 && !loading ? (
        <View style={styles.center}>
          <Text style={[styles.messageText, { color: textColor }]}>
            No requests found
          </Text>
        </View>
      ) : (
        myRequests.map((request) => (
          <View key={request.id} style={[styles.requestCard, { backgroundColor: cardColor }]}>
            <View style={styles.requestInfo}>
              <Text style={[styles.coachName, { color: textColor }]}>
                Coach: {request.coach?.name || 'Unknown Coach'}
              </Text>
              <Text style={[styles.requestDate, { color: COLORS.greyscale600 }]}>
                Requested: {new Date(request.requested_on).toLocaleDateString()}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(request.status) }]}>
              <Text style={[styles.statusText, { color: COLORS.white }]}>
                {request.status.toUpperCase()}
              </Text>
            </View>
          </View>
        ))
      )}
    </ScrollView>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor: cardColor }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'coaches' && styles.activeTab]}
          onPress={() => setActiveTab('coaches')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'coaches' ? COLORS.primary : textColor }]}>
            Coaches
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' && styles.activeTab]}
          onPress={() => setActiveTab('requests')}
        >
          <Text style={[styles.tabText, { color: activeTab === 'requests' ? COLORS.primary : textColor }]}>
            My Requests
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.center}>
          <Text style={[styles.loadingText, { color: textColor }]}>
            Loading...
          </Text>
        </View>
      ) : activeTab === 'coaches' ? renderCoachesTab() : renderRequestsTab()}
    </SafeAreaView>
  );
}

export default function HireScreen() {
  return (
    <PageErrorBoundary>
      <HireScreenContent />
    </PageErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 16 },
  messageText: { fontSize: 16 },
  tabContainer: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.greyscale300,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  activeTab: {
    backgroundColor: COLORS.primary + '20', // 20% opacity
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
  },
  coachCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  coachInfo: {
    flex: 1,
  },
  coachName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  coachEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  coachPhone: {
    fontSize: 14,
  },
  hireButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  hireButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  requestCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  requestInfo: {
    flex: 1,
  },
  requestDate: {
    fontSize: 14,
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
});