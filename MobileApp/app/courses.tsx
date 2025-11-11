import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Image, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS, images } from '../constants';
import { courseService, Course } from '../services/content';
import { bookingService, Booking } from '../services/booking';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function CoursesScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [bookingLoading, setBookingLoading] = useState<string | null>(null);

  useEffect(() => {
    loadCourses();
    if (user) {
      loadMyBookings();
    }
  }, [user]);

  useEffect(() => {
    filterCourses();
  }, [courses, searchQuery]);

  const loadCourses = async () => {
    try {
      setLoading(true);
      const result = await courseService.getAllCourses();
      console.log('Courses page - API result:', result);
      
      // Handle different response formats
      if (Array.isArray(result)) {
        setCourses(result.slice(0, 10));
        console.log('Courses page - Loaded course items from direct array:', result.slice(0, 10));
      } else if ((result as any).courses && Array.isArray((result as any).courses)) {
        setCourses((result as any).courses.slice(0, 10));
        console.log('Courses page - Loaded course items from response.courses:', (result as any).courses.slice(0, 10));
      } else if (result.success && result.data) {
        // Check if data has courses array (new API format)
        if ((result.data as any).courses && Array.isArray((result.data as any).courses)) {
          setCourses((result.data as any).courses.slice(0, 10));
          console.log('Courses page - Loaded course items from response.data.courses:', (result.data as any).courses.slice(0, 10));
        } else if (Array.isArray(result.data)) {
          setCourses(result.data.slice(0, 10));
          console.log('Courses page - Loaded course items from response.data array:', result.data.slice(0, 10));
        } else {
          console.log('Courses page - Unexpected data format:', result.data);
        }
      } else {
        console.log('Courses API returned unexpected format:', result);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyBookings = async () => {
    try {
      const result = await bookingService.getMyBookings();
      if (result.success) {
        setMyBookings(result.data);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const handleBooking = async (courseId: string) => {
    if (!user) {
      Alert.alert('Error', 'Please log in to book courses');
      return;
    }

    setBookingLoading(courseId);
    try {
      const result = await bookingService.createBooking(courseId);
      if (result.success) {
        Alert.alert('Success', 'Course booked successfully!');
        await loadMyBookings(); // Refresh bookings
      } else {
        Alert.alert('Error', result.message || 'Failed to book course');
      }
    } catch (error) {
      console.error('Booking error:', error);
      Alert.alert('Error', 'Failed to book course. Please try again.');
    } finally {
      setBookingLoading(null);
    }
  };

  const handleJoinWaitlist = async (courseId: string) => {
    if (!user) {
      Alert.alert('Error', 'Please log in to join waitlist');
      return;
    }

    setBookingLoading(courseId);
    try {
      const result = await bookingService.joinWaitlist(courseId);
      if (result.success) {
        Alert.alert('Success', 'Joined waitlist successfully!');
      } else {
        Alert.alert('Error', result.message || 'Failed to join waitlist');
      }
    } catch (error) {
      console.error('Waitlist error:', error);
      Alert.alert('Error', 'Failed to join waitlist. Please try again.');
    } finally {
      setBookingLoading(null);
    }
  };

  const isBooked = (courseId: string) => {
    return myBookings.some(booking => booking.course_id === courseId && booking.status === 'confirmed');
  };

  const isWaitlisted = (courseId: string) => {
    return myBookings.some(booking => booking.course_id === courseId && booking.status === 'waitlisted');
  };

  const filterCourses = () => {
    let filtered = courses;

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Sort by date (descending)
    filtered.sort((a, b) => {
      const aDate = new Date(a.created_at);
      const bDate = new Date(b.created_at);
      return bDate.getTime() - aDate.getTime();
    });

    setFilteredCourses(filtered);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 24) {
      return 'Today';
    } else if (diffInHours < 48) {
      return 'Yesterday';
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} days ago`;
    }
  };

  const getImageForCourse = (item: Course, index: number) => {
    // First check if course has a banner_url
    if (item.banner_url) {
      return { uri: item.banner_url };
    }
    // Fallback to local images
    const courseImages = [images.workout1, images.workout2, images.workout3, images.workout4, images.workout5, images.workout6, images.workout7, images.workout8, images.workout9];
    return courseImages[index % courseImages.length];
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={24} color={dark ? COLORS.white : COLORS.greyscale900} />
      </TouchableOpacity>
      <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        Courses
      </Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const renderSearchBar = () => (
    <View style={[styles.searchContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
      <Ionicons name="search-outline" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
      <TextInput
        style={[styles.searchInput, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
        placeholder="Search courses..."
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
  );

  const renderCourseItem = ({ item, index }: { item: Course, index: number }) => (
    <TouchableOpacity
      style={[styles.courseCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
      onPress={() => router.push(`/courses/${item.id}`)}
      activeOpacity={0.7}
    >
      <Image
        source={getImageForCourse(item, index)}
        style={styles.courseImage}
        resizeMode="cover"
      />
      <View style={styles.courseContent}>
        <View style={styles.courseBadge}>
          <Ionicons name="fitness-outline" size={10} color="#FFFFFF" />
          <Text style={styles.badgeText}>{item.category.toUpperCase()}</Text>
        </View>

        <Text style={[styles.courseTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]} numberOfLines={2}>
          {item.title}
        </Text>

        {item.description && (
          <Text style={[styles.courseExcerpt, { color: dark ? COLORS.gray3 : COLORS.gray }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.courseDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={14} color="#FF6B6B" />
            <Text style={[styles.detailText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatTime(item.start_time)} - {formatTime(item.end_time)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="people-outline" size={14} color="#FF6B6B" />
            <Text style={[styles.detailText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {item.capacity} people
            </Text>
          </View>

          {item.coach && (
            <View style={styles.detailRow}>
              <Ionicons name="person-outline" size={14} color="#FF6B6B" />
              <Text style={[styles.detailText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                {item.coach.name}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.courseFooter}>
          <View style={styles.dateContainer}>
            <Ionicons name="time-outline" size={14} color={dark ? COLORS.gray3 : COLORS.gray} />
            <Text style={[styles.dateText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatRelativeTime(item.created_at)}
            </Text>
          </View>

          {user && (
            <View style={styles.bookingContainer}>
              {isBooked(item.id) ? (
                <View style={styles.bookedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                  <Text style={[styles.bookedText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    Booked
                  </Text>
                </View>
              ) : isWaitlisted(item.id) ? (
                <View style={styles.waitlistedBadge}>
                  <Ionicons name="time-outline" size={14} color="#f59e0b" />
                  <Text style={[styles.waitlistedText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    Waitlisted
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.bookButton}
                  onPress={() => handleBooking(item.id)}
                  disabled={bookingLoading === item.id}
                >
                  {bookingLoading === item.id ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
                      <Text style={styles.bookButtonText}>Book</Text>
                    </>
                  )}
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="fitness-outline" size={64} color={dark ? COLORS.gray3 : COLORS.gray} />
      <Text style={[styles.emptyTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        {searchQuery ? 'No Courses Found' : 'No Courses Available'}
      </Text>
      <Text style={[styles.emptyText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
        {searchQuery ? 'Try adjusting your search' : 'Check back later for new courses'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading courses...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      {renderHeader()}

      <View style={styles.content}>
        {renderSearchBar()}

        <Text style={[styles.statsRow, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'} found
        </Text>

        <FlatList
          data={filteredCourses}
          keyExtractor={(item) => item.id}
          renderItem={renderCourseItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={renderEmpty}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  statsRow: {
    marginBottom: 16,
    fontSize: 14,
    fontWeight: '500',
  },
  listContent: {
    paddingBottom: 20,
  },
  courseCard: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  courseImage: {
    width: '100%',
    height: 200,
  },
  courseContent: {
    padding: 16,
  },
  courseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 12,
    gap: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 24,
  },
  courseExcerpt: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  courseDetails: {
    marginBottom: 12,
    gap: 6,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 13,
    fontWeight: '500',
  },
  courseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
  },
  bookingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bookedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  bookedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  waitlistedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  waitlistedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    fontWeight: '500',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    textAlign: 'center',
  },
});