import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Alert,
  RefreshControl,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS } from '../../constants';
import { coachService, Coach, CoachRequest } from '../../services/coach';
import { useAuth } from '../../contexts/AuthContext';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import PageErrorBoundary from '../../components/PageErrorBoundary';

const { width } = Dimensions.get('window');

function CoachesScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'coaches' | 'requests'>('coaches');
  
  // Coaches Tab State
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [filteredCoaches, setFilteredCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [hiringLoading, setHiringLoading] = useState<string | null>(null);
  
  // Requests Tab State
  const [requests, setRequests] = useState<CoachRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const textColor = dark ? COLORS.white : COLORS.greyscale900;
  const backgroundColor = colors?.background || '#ffffff';

  useEffect(() => {
    if (activeTab === 'coaches') {
      loadCoaches();
    } else {
      loadRequests();
    }
  }, [activeTab]);

  // Refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      if (activeTab === 'requests') {
        loadRequests();
      }
    }, [activeTab])
  );

  const loadCoaches = async () => {
    try {
      setLoading(true);
      console.log('Loading coaches...');
      const response = await coachService.getAllCoaches();
      console.log('Coaches response:', response);
      
      if (response.success && response.data) {
        setCoaches(response.data);
        setFilteredCoaches(response.data);
      } else {
        setCoaches([]);
        setFilteredCoaches([]);
      }
    } catch (error) {
      console.error('Error loading coaches:', error);
      setCoaches([]);
      setFilteredCoaches([]);
      Alert.alert('Error', 'Failed to load coaches. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadRequests = async () => {
    try {
      setRequestsLoading(true);
      const response = await coachService.getMyRequests();
      if (response.success) {
        setRequests(response.data || []);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setRequestsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (activeTab === 'coaches') {
      loadCoaches();
    } else {
      loadRequests();
    }
  };

  useEffect(() => {
    filterCoaches();
  }, [coaches, searchQuery]);

  const filterCoaches = () => {
    let filtered = coaches;

    if (searchQuery) {
      filtered = filtered.filter(coach =>
        coach.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredCoaches(filtered);
  };

  const handleHireCoach = async (coachId: string) => {
    if (!user) {
      Alert.alert('Error', 'Please log in to hire a coach');
      return;
    }

    setHiringLoading(coachId);
    try {
      const result = await coachService.sendHiringRequest(coachId);
      if (result.success) {
        Alert.alert(
          'Success',
          'Hiring request sent successfully! The coach will review your request.',
          [{ text: 'OK', onPress: () => setActiveTab('requests') }]
        );
      } else {
        Alert.alert('Error', result.message || 'Failed to send hiring request');
      }
    } catch (error) {
      console.error('Hiring error:', error);
      Alert.alert('Error', 'Failed to send hiring request. Please try again.');
    } finally {
      setHiringLoading(null);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    Alert.alert(
      'Cancel Request',
      'Are you sure you want to cancel this request?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              // Note: Backend doesn't support cancelling requests yet
              Alert.alert('Info', 'Cancel request feature will be available soon');
              // TODO: Uncomment when backend adds this endpoint
              // const result = await coachService.cancelRequest(requestId);
              // if (result.success) {
              //   Alert.alert('Success', 'Request cancelled successfully');
              //   loadRequests();
              // } else {
              //   Alert.alert('Error', result.message || 'Failed to cancel request');
              // }
            } catch (error) {
              console.error('Cancel error:', error);
              Alert.alert('Error', 'Failed to cancel request');
            }
          },
        },
      ]
    );
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return { 
          color: '#F59E0B', 
          bg: 'rgba(245, 158, 11, 0.15)', 
          icon: 'hourglass-outline' as const,
          label: 'Pending'
        };
      case 'accepted':
        return { 
          color: '#10B981', 
          bg: 'rgba(16, 185, 129, 0.15)', 
          icon: 'checkmark-circle' as const,
          label: 'Accepted'
        };
      case 'rejected':
        return { 
          color: '#EF4444', 
          bg: 'rgba(239, 68, 68, 0.15)', 
          icon: 'close-circle' as const,
          label: 'Rejected'
        };
      default:
        return { 
          color: '#6B7280', 
          bg: 'rgba(107, 114, 128, 0.15)', 
          icon: 'help-circle' as const,
          label: 'Unknown'
        };
    }
  };

  const renderCoachCard = ({ item }: { item: Coach }) => {
    const cardBg = dark ? COLORS.dark2 : COLORS.white;
    const isHiring = hiringLoading === item.id;

    return (
      <View style={[styles.coachCard, { backgroundColor: cardBg }]}>
        <LinearGradient
          colors={['#6366F1', '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.coachHeader}
        >
          <View style={styles.avatarContainer}>
            {(item as any).avatar ? (
              <Image source={{ uri: (item as any).avatar }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>
                  {item.name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
          </View>
        </LinearGradient>

        <View style={styles.coachBody}>
          <Text style={[styles.coachName, { color: textColor }]}>{item.name}</Text>
          <View style={styles.coachEmail}>
            <Ionicons name="mail-outline" size={14} color={dark ? COLORS.gray3 : COLORS.gray} />
            <Text style={[styles.emailText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {item.email}
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.hireButton, isHiring && styles.hireButtonDisabled]}
            onPress={() => handleHireCoach(item.id)}
            disabled={isHiring}
          >
            {isHiring ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="person-add" size={18} color="#fff" />
                <Text style={styles.hireButtonText}>Send Request</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderRequestCard = ({ item }: { item: CoachRequest }) => {
    const statusInfo = getStatusInfo(item.status);
    const cardBg = dark ? COLORS.dark2 : COLORS.white;

    return (
      <View style={[styles.requestCard, { backgroundColor: cardBg }]}>
        {/* Gradient Header */}
        <LinearGradient
          colors={
            item.status === 'accepted' 
              ? ['#10B981', '#059669'] 
              : item.status === 'rejected'
              ? ['#EF4444', '#DC2626']
              : [COLORS.primary, '#F97316']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.requestCardHeader}
        >
          <View style={styles.requestHeaderLeft}>
            <View style={styles.avatarWhite}>
              {(item as any).coach?.avatar ? (
                <Image 
                  source={{ uri: (item as any).coach.avatar }} 
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={styles.avatarWhiteText}>
                  {item.coach?.name?.charAt(0).toUpperCase() || 'C'}
                </Text>
              )}
            </View>
            <View style={styles.requestHeaderInfo}>
              <Text style={styles.requestCardTitle}>
                {item.coach?.name || 'Unknown Coach'}
              </Text>
              <View style={styles.requestHeaderRow}>
                <Ionicons name="mail" size={12} color="rgba(255,255,255,0.9)" />
                <Text style={styles.requestCardSubtitle}>
                  {item.coach?.email || 'No email'}
                </Text>
              </View>
            </View>
          </View>
          
          <View style={[styles.statusBadgeWhite, { opacity: 0.95 }]}>
            <Ionicons name={statusInfo.icon} size={14} color={statusInfo.color} />
          </View>
        </LinearGradient>

        {/* Card Body */}
        <View style={styles.requestCardBody}>
          <View style={styles.requestInfoRow}>
            <View style={[styles.infoItem, { flex: 1 }]}>
              <View style={styles.infoIconBg}>
                <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
              </View>
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Requested On
                </Text>
                <Text style={[styles.infoValue, { color: textColor }]}>
                  {new Date(item.created_at).toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </Text>
              </View>
            </View>

            <View style={[styles.infoItem, { flex: 1 }]}>
              <View style={[styles.infoIconBg, { backgroundColor: statusInfo.bg }]}>
                <Ionicons name={statusInfo.icon} size={16} color={statusInfo.color} />
              </View>
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Status
                </Text>
                <Text style={[styles.infoValue, { color: statusInfo.color, fontWeight: '600' }]}>
                  {statusInfo.label}
                </Text>
              </View>
            </View>
          </View>

          {item.updated_at && item.updated_at !== item.created_at && (
            <View style={[styles.updateRow, { backgroundColor: dark ? COLORS.dark3 : '#F9FAFB' }]}>
              <Ionicons name="time-outline" size={14} color={dark ? COLORS.gray3 : COLORS.gray} />
              <Text style={[styles.updateText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Last updated: {new Date(item.updated_at).toLocaleDateString('en-US', { 
                  month: 'short', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
            </View>
          )}

          {item.status === 'pending' && (
            <TouchableOpacity
              style={styles.cancelRequestButton}
              onPress={() => handleCancelRequest(item.id)}
            >
              <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
              <Text style={styles.cancelRequestText}>Cancel Request</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIconContainer, { backgroundColor: dark ? COLORS.dark2 : '#F3F4F6' }]}>
        <Ionicons 
          name={activeTab === 'coaches' ? 'people-outline' : 'document-text-outline'} 
          size={48} 
          color={dark ? COLORS.gray3 : COLORS.gray} 
        />
      </View>
      <Text style={[styles.emptyTitle, { color: textColor }]}>
        {activeTab === 'coaches' ? 'No Coaches Available' : 'No Requests Yet'}
      </Text>
      <Text style={[styles.emptyText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
        {activeTab === 'coaches' 
          ? 'Browse available coaches and send hiring requests'
          : 'Your coach hiring requests will appear here'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]} edges={['top']}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor, borderBottomColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
        <TouchableOpacity 
          onPress={() => router.back()} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: textColor }]}>Coaches</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'coaches' && styles.activeTab]}
          onPress={() => setActiveTab('coaches')}
        >
          <Ionicons 
            name="people" 
            size={20} 
            color={activeTab === 'coaches' ? COLORS.primary : (dark ? COLORS.gray3 : COLORS.gray)} 
          />
          <Text style={[styles.tabText, { color: activeTab === 'coaches' ? COLORS.primary : textColor }]}>
            Browse Coaches
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'requests' && styles.activeTab]}
          onPress={() => setActiveTab('requests')}
        >
          <Ionicons 
            name="document-text" 
            size={20} 
            color={activeTab === 'requests' ? COLORS.primary : (dark ? COLORS.gray3 : COLORS.gray)} 
          />
          <Text style={[styles.tabText, { color: activeTab === 'requests' ? COLORS.primary : textColor }]}>
            My Requests
          </Text>
          {requests.filter(r => r.status === 'pending').length > 0 && activeTab !== 'requests' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{requests.filter(r => r.status === 'pending').length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Search Bar (only for coaches tab) */}
      {activeTab === 'coaches' && (
        <View style={[styles.searchContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <Ionicons name="search-outline" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Search coaches..."
            placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Content */}
      {activeTab === 'coaches' ? (
        loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={[styles.loadingText, { color: textColor }]}>
              Loading coaches...
            </Text>
          </View>
        ) : (
          <FlatList
            data={filteredCoaches}
            renderItem={renderCoachCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
              />
            }
          />
        )
      ) : (
        requestsLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={[styles.loadingText, { color: textColor }]}>
              Loading requests...
            </Text>
          </View>
        ) : (
          <FlatList
            data={requests}
            renderItem={renderRequestCard}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={renderEmptyState}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
              />
            }
          />
        )
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  tabContainer: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  activeTab: {
    backgroundColor: COLORS.primary + '15',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  badge: {
    backgroundColor: COLORS.primary,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  coachCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  coachHeader: {
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarContainer: {
    marginTop: 40,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#fff',
  },
  avatarPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#fff',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.primary,
  },
  coachBody: {
    padding: 16,
    paddingTop: 50,
    alignItems: 'center',
  },
  coachName: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  coachEmail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
  },
  emailText: {
    fontSize: 13,
  },
  hireButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
    width: '100%',
  },
  hireButtonDisabled: {
    opacity: 0.6,
  },
  hireButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  requestCard: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  requestCardHeader: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  requestHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarWhite: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  avatarWhiteText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  requestHeaderInfo: {
    flex: 1,
  },
  requestCardTitle: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  requestHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  requestCardSubtitle: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
  },
  statusBadgeWhite: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  requestCardBody: {
    padding: 16,
    gap: 12,
  },
  requestInfoRow: {
    flexDirection: 'row',
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoIconBg: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FEF3F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    marginBottom: 2,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  updateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 10,
    borderRadius: 8,
  },
  updateText: {
    fontSize: 12,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  requestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  avatarSmall: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarSmallText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  requestTextInfo: {
    flex: 1,
  },
  requestCoachName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  requestEmail: {
    fontSize: 12,
    flex: 1,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  requestBody: {
    gap: 12,
  },
  requestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  requestDate: {
    fontSize: 13,
  },
  messageContainer: {
    gap: 4,
  },
  messageLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  cancelRequestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#EF4444',
    gap: 6,
  },
  cancelRequestText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

function HireTab() {
  return (
    <PageErrorBoundary>
      <CoachesScreen />
    </PageErrorBoundary>
  );
}

export default HireTab;
