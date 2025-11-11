import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl, Dimensions, Image, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS } from '../../constants';
import PageErrorBoundary from '../../components/PageErrorBoundary';
import { bookingsService, Booking } from '../../services/bookings';
import { useAuth } from '../../contexts/AuthContext';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

function BookingsScreenContent() {
  const { colors, dark } = useTheme();
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past'>('upcoming');

  const backgroundColor = colors?.background || '#ffffff';
  const textColor = dark ? COLORS.white : COLORS.greyscale900;

  useEffect(() => {
    loadBookings();
  }, []);

  // Refresh when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadBookings();
    }, [])
  );

  const loadBookings = async () => {
    setLoading(true);
    try {
      console.log('Loading bookings for user:', user?.id);
      const response = await bookingsService.getMyBookings();
      console.log('Bookings API response:', response);
      if (response.success) {
        const bookingsArray = Array.isArray(response.data) ? response.data : response.data?.bookings || [];
        console.log('Bookings data:', bookingsArray);
        setBookings(bookingsArray);
      } else {
        console.log('API call failed:', response);
        setBookings([]);
      }
    } catch (error: any) {
      console.error('Error loading bookings:', error);
      setBookings([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadBookings();
  };

  const handleCancelBooking = async (bookingId: string) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes',
          style: 'destructive',
          onPress: async () => {
            try {
              await bookingsService.cancelBooking(bookingId);
              Alert.alert('Success', 'Booking cancelled successfully');
              loadBookings(); // Refresh the list
            } catch (error: any) {
              console.error('Error cancelling booking:', error);
              Alert.alert('Error', error.message || 'Failed to cancel booking');
            }
          },
        },
      ]
    );
  };

  const filteredBookings = bookings.filter(booking => {
    const now = new Date();
    const bookingDate = new Date(booking.course?.start_date || booking.booking_date);

    if (activeTab === 'upcoming') {
      return booking.status !== 'cancelled' && bookingDate >= now;
    } else {
      return bookingDate < now || booking.status === 'cancelled';
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    // Handle both full datetime strings and time-only strings
    const date = new Date(timeString);
    
    // Check if valid date
    if (isNaN(date.getTime())) {
      // Try parsing as time-only format
      return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    }
    
    // Valid datetime - extract time
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'confirmed':
        return { color: '#10B981', bg: 'rgba(16, 185, 129, 0.1)', icon: 'checkmark-circle' as const, label: 'Confirmed' };
      case 'cancelled':
        return { color: '#EF4444', bg: 'rgba(239, 68, 68, 0.1)', icon: 'close-circle' as const, label: 'Cancelled' };
      case 'pending':
        return { color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.1)', icon: 'time' as const, label: 'Pending' };
      default:
        return { color: '#6B7280', bg: 'rgba(107, 114, 128, 0.1)', icon: 'help-circle' as const, label: 'Unknown' };
    }
  };

  const renderBookingCard = (booking: Booking) => {
    const statusInfo = getStatusInfo(booking.status);
    const cardBg = dark ? COLORS.dark2 : COLORS.white;
    const isUpcoming = activeTab === 'upcoming';
    const canCancel = isUpcoming && booking.status === 'confirmed' && bookingsService.canCancelBooking(booking);
    const hasBanner = booking.course?.banner_url;

    return (
      <View key={booking.id} style={[styles.bookingCard, { backgroundColor: cardBg }]}>
        {/* Banner Image or Gradient Header */}
        {hasBanner ? (
          <ImageBackground
            source={{ uri: booking.course.banner_url }}
            style={styles.bannerImage}
            imageStyle={styles.bannerImageStyle}
          >
            <LinearGradient
              colors={['rgba(0,0,0,0.5)', 'rgba(0,0,0,0.7)']}
              style={styles.bannerOverlay}
            >
              <View style={styles.headerContent}>
                <View style={styles.headerLeft}>
                  <View style={styles.iconCircle}>
                    <Ionicons name="barbell" size={20} color="#fff" />
                  </View>
                  <View style={styles.titleContainer}>
                    <Text style={styles.courseTitle} numberOfLines={2}>
                      {booking.course?.title || 'Course'}
                    </Text>
                  </View>
                </View>
                <View style={[styles.statusBadgeWhiteBooking, { opacity: 0.95 }]}>
                  <Ionicons name={statusInfo.icon} size={16} color={statusInfo.color} />
                </View>
              </View>
            </LinearGradient>
          </ImageBackground>
        ) : (
          <LinearGradient
            colors={isUpcoming ? ['#FF6B6B', '#FF8E53'] : ['#6B7280', '#9CA3AF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardHeader}
          >
            <View style={styles.headerContent}>
              <View style={styles.headerLeft}>
                <View style={styles.iconCircle}>
                  <Ionicons name="barbell" size={20} color="#fff" />
                </View>
                <View style={styles.titleContainer}>
                  <Text style={styles.courseTitle} numberOfLines={1}>
                    {booking.course?.title || 'Course'}
                  </Text>
                </View>
              </View>
              <View style={[styles.statusBadgeWhiteBooking, { opacity: 0.95 }]}>
                <Ionicons name={statusInfo.icon} size={16} color={statusInfo.color} />
              </View>
            </View>
          </LinearGradient>
        )}

        {/* Details */}
        <View style={styles.cardBody}>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <View style={[styles.detailIconBg, { backgroundColor: '#FEF3F2' }]}>
                <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
              </View>
              <View style={styles.detailContent}>
                <Text style={[styles.detailLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  DATE
                </Text>
                <Text style={[styles.detailValue, { color: textColor }]}>
                  {formatDate(booking.course?.start_date || booking.booking_date)}
                </Text>
              </View>
            </View>

            {booking.course?.start_time && (
              <View style={styles.detailItem}>
                <View style={[styles.detailIconBg, { backgroundColor: '#F0F9FF' }]}>
                  <Ionicons name="time-outline" size={18} color="#0EA5E9" />
                </View>
                <View style={styles.detailContent}>
                  <Text style={[styles.detailLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    TIME
                  </Text>
                  <Text style={[styles.detailValue, { color: textColor }]}>
                    {formatTime(booking.course.start_time)}
                  </Text>
                </View>
              </View>
            )}
          </View>

          {booking.course?.coach && (
            <View style={[styles.coachRow, { backgroundColor: dark ? COLORS.dark3 : '#F9FAFB' }]}>
              <View style={styles.coachAvatar}>
                <Text style={styles.coachAvatarText}>
                  {booking.course.coach.name?.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.coachInfo}>
                <Text style={[styles.coachLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Coach
                </Text>
                <Text style={[styles.coachName, { color: textColor }]}>
                  {booking.course.coach.name}
                </Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusInfo.bg }]}>
                <Ionicons name={statusInfo.icon} size={12} color={statusInfo.color} />
                <Text style={[styles.statusText, { color: statusInfo.color }]}>
                  {statusInfo.label}
                </Text>
              </View>
            </View>
          )}

          {!booking.course?.coach && (
            <View style={[styles.statusRow, { backgroundColor: statusInfo.bg }]}>
              <Ionicons name={statusInfo.icon} size={14} color={statusInfo.color} />
              <Text style={[styles.statusRowText, { color: statusInfo.color }]}>
                {statusInfo.label}
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        {canCancel && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelBooking(booking.id)}
          >
            <Ionicons name="close-circle-outline" size={20} color="#fff" />
            <Text style={styles.cancelButtonText}>Cancel Booking</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <View style={[styles.emptyIconContainer, { backgroundColor: dark ? COLORS.dark2 : '#F3F4F6' }]}>
        <Ionicons 
          name={activeTab === 'upcoming' ? 'calendar-outline' : 'time-outline'} 
          size={48} 
          color={dark ? COLORS.gray3 : COLORS.gray} 
        />
      </View>
      <Text style={[styles.emptyTitle, { color: textColor }]}>
        No {activeTab === 'upcoming' ? 'Upcoming' : 'Past'} Bookings
      </Text>
      <Text style={[styles.emptyText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
        {activeTab === 'upcoming' 
          ? 'Book a class or course to see your upcoming schedule'
          : 'Your past bookings will appear here'}
      </Text>
      {activeTab === 'upcoming' && (
        <TouchableOpacity
          style={styles.browseButton}
          onPress={() => router.push('/courses')}
        >
          <Text style={styles.browseButtonText}>Browse Courses</Text>
        </TouchableOpacity>
      )}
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
        <Text style={[styles.headerTitle, { color: textColor }]}>My Bookings</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tab Navigation */}
      <View style={[styles.tabContainer, { backgroundColor }]}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'upcoming' && styles.activeTab]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Ionicons 
            name="calendar" 
            size={20} 
            color={activeTab === 'upcoming' ? COLORS.primary : (dark ? COLORS.gray3 : COLORS.gray)} 
          />
          <Text style={[styles.tabText, { color: activeTab === 'upcoming' ? COLORS.primary : textColor }]}>
            Upcoming
          </Text>
          {filteredBookings.length > 0 && activeTab === 'upcoming' && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{bookings.filter(b => {
                const now = new Date();
                const bookingDate = new Date(b.course?.start_date || b.booking_date);
                return b.status !== 'cancelled' && bookingDate >= now;
              }).length}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'past' && styles.activeTab]}
          onPress={() => setActiveTab('past')}
        >
          <Ionicons 
            name="time" 
            size={20} 
            color={activeTab === 'past' ? COLORS.primary : (dark ? COLORS.gray3 : COLORS.gray)} 
          />
          <Text style={[styles.tabText, { color: activeTab === 'past' ? COLORS.primary : textColor }]}>
            Past
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <Ionicons name="hourglass-outline" size={48} color={COLORS.primary} />
            <Text style={[styles.loadingText, { color: textColor }]}>
              Loading your bookings...
            </Text>
          </View>
        ) : filteredBookings.length === 0 ? (
          renderEmptyState()
        ) : (
          filteredBookings.map(renderBookingCard)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function BookingsScreen() {
  return (
    <PageErrorBoundary>
      <BookingsScreenContent />
    </PageErrorBoundary>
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
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 32 },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  loadingText: { 
    fontSize: 16,
    marginTop: 16,
  },
  bookingCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  bannerImage: {
    width: '100%',
    height: 140,
  },
  bannerImageStyle: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  bannerOverlay: {
    flex: 1,
    padding: 16,
    justifyContent: 'flex-end',
  },
  cardHeader: {
    padding: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  courseTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
  courseCategory: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  statusBadgeWhiteBooking: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    padding: 16,
    gap: 16,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  detailItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailIconBg: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
  },
  coachRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  coachAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  coachAvatarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  coachInfo: {
    flex: 1,
  },
  coachLabel: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  coachName: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 8,
    gap: 6,
  },
  statusRowText: {
    fontSize: 13,
    fontWeight: '600',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailText: {
    fontSize: 14,
    flex: 1,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    marginHorizontal: 16,
    marginBottom: 16,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 15,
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
    marginBottom: 24,
  },
  browseButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  browseButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});