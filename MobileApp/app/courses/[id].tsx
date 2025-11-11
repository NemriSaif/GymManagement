import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
  Share,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, images } from '../../constants';
import { courseService, Course } from '../../services/content';
import { bookingService, Booking, WaitlistEntry } from '../../services/booking';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalSearchParams, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function CourseDetailScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const { id } = useLocalSearchParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [courseBookings, setCourseBookings] = useState<Booking[]>([]);
  const [courseWaitlist, setCourseWaitlist] = useState<WaitlistEntry[]>([]);
  const [loadingParticipants, setLoadingParticipants] = useState(false);

  const isCoach = user?.role === 'coach' && course?.coach_id === user?.id;

  useEffect(() => {
    if (id) {
      loadCourseDetail();
      if (user) {
        loadMyBookings();
        // Load bookings and waitlist if user is the coach
        if (user.role === 'coach') {
          loadCourseParticipants();
        }
      }
    }
  }, [id, user]);

  const loadCourseParticipants = async () => {
    if (!id) return;
    
    setLoadingParticipants(true);
    try {
      const [bookingsResult, waitlistResult] = await Promise.all([
        bookingService.getCourseBookings(id as string),
        bookingService.getCourseWaitlist(id as string)
      ]);

      if (bookingsResult.success) {
        setCourseBookings(bookingsResult.data);
      }

      if (waitlistResult.success) {
        setCourseWaitlist(waitlistResult.data);
      }
    } catch (error) {
      console.error('Error loading course participants:', error);
    } finally {
      setLoadingParticipants(false);
    }
  };

  const loadCourseDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading course detail for ID:', id);

      // Get all courses and find the specific item
      const result = await courseService.getAllCourses();
      console.log('Courses list result:', result);

      let coursesArray: Course[] = [];

      if (result.success && result.data) {
        // Check if data has courses array (new API format)
        if ((result.data as any).courses && Array.isArray((result.data as any).courses)) {
          coursesArray = (result.data as any).courses;
          console.log('Courses from response.data.courses:', coursesArray);
        } else if (Array.isArray(result.data)) {
          coursesArray = result.data;
          console.log('Courses from response.data array:', coursesArray);
        } else {
          console.log('Unexpected data format in response.data:', result.data);
        }
      } else if (Array.isArray(result)) {
        coursesArray = result;
        console.log('Courses from direct array:', coursesArray);
      } else if ((result as any).courses && Array.isArray((result as any).courses)) {
        coursesArray = (result as any).courses;
        console.log('Courses from response.courses:', coursesArray);
      } else {
        console.log('Unexpected response format:', result);
      }

      const foundCourse = coursesArray.find((item: Course) => item.id === id);
      if (foundCourse) {
        setCourse(foundCourse);
        console.log('Found course:', foundCourse);
      } else {
        setError('Course not found');
      }
    } catch (err) {
      console.error('Error loading course detail:', err);
      setError('Failed to load course details');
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

  const handleBooking = async () => {
    if (!user) {
      Alert.alert('Error', 'Please log in to book courses');
      return;
    }

    setBookingLoading(true);
    try {
      const result = await bookingService.createBooking(id as string);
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
      setBookingLoading(false);
    }
  };

  const handleJoinWaitlist = async () => {
    if (!user) {
      Alert.alert('Error', 'Please log in to join waitlist');
      return;
    }

    setBookingLoading(true);
    try {
      const result = await bookingService.joinWaitlist(id as string);
      if (result.success) {
        Alert.alert('Success', 'Joined waitlist successfully!');
        await loadMyBookings(); // Refresh bookings
      } else {
        Alert.alert('Error', result.message || 'Failed to join waitlist');
      }
    } catch (error) {
      console.error('Waitlist error:', error);
      Alert.alert('Error', 'Failed to join waitlist. Please try again.');
    } finally {
      setBookingLoading(false);
    }
  };

  const isBooked = () => {
    return myBookings.some(booking => booking.course_id === id && booking.status === 'confirmed');
  };

  const isWaitlisted = () => {
    return myBookings.some(booking => booking.course_id === id && booking.status === 'waitlisted');
  };

  const getImageForCourse = (course: Course) => {
    if (course.banner_url) {
      return { uri: course.banner_url };
    }
    const courseImages = [images.workout1, images.workout2, images.workout3, images.workout4, images.workout5, images.workout6, images.workout7, images.workout8, images.workout9];
    return courseImages[0]; // Use first image as fallback
  };

  const formatTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${course?.title}\n\n${course?.description}\n\nTime: ${formatTime(course?.start_time)} - ${formatTime(course?.end_time)}\nCapacity: ${course?.capacity} people`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading course...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !course) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={64} color={dark ? COLORS.gray3 : COLORS.gray} />
          <Text style={[styles.errorText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            {error || 'Course not found'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadCourseDetail}>
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero Image with Overlay */}
        <View style={styles.heroContainer}>
          <Image
            source={getImageForCourse(course)}
            resizeMode="cover"
            style={styles.heroImage}
          />
          
          {/* Floating Back Button */}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.heroGradient}
          >
            <View style={styles.heroContent}>
              <View style={styles.heroBadge}>
                <Ionicons name="fitness" size={14} color="#FFFFFF" />
                <Text style={styles.heroBadgeText}>COURSE</Text>
              </View>
              <Text style={styles.heroTitle} numberOfLines={3}>
                {course.title}
              </Text>
              {isBooked() && (
                <View style={styles.bookingStatusBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                  <Text style={styles.bookingStatusText}>You're enrolled</Text>
                </View>
              )}
              {isWaitlisted() && (
                <View style={styles.bookingStatusBadge}>
                  <Ionicons name="time" size={16} color="#FFA726" />
                  <Text style={[styles.bookingStatusText, { color: '#FFA726' }]}>On waitlist</Text>
                </View>
              )}
            </View>
          </LinearGradient>
        </View>

        {/* Action Buttons */}
        <View style={[styles.actionsContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={24} color="#FF6B6B" />
            <Text style={[styles.actionText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>Share</Text>
          </TouchableOpacity>
          <View style={[styles.actionDivider, { backgroundColor: dark ? COLORS.dark3 : '#E8ECF4' }]} />
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="bookmark-outline" size={24} color="#FF6B6B" />
            <Text style={[styles.actionText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Course Info Cards */}
        <View style={styles.infoGrid}>
          {/* Schedule Card */}
          <View style={[styles.infoCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
              <Ionicons name="time-outline" size={24} color="#FF6B6B" />
            </View>
            <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Schedule</Text>
            <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {formatTime(course.start_time)}
            </Text>
            <Text style={[styles.infoSubValue, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              to {formatTime(course.end_time)}
            </Text>
          </View>

          {/* Capacity Card */}
          <View style={[styles.infoCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(255, 107, 107, 0.1)' }]}>
              <Ionicons name="people-outline" size={24} color="#FF6B6B" />
            </View>
            <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Capacity</Text>
            <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {course.capacity}
            </Text>
            <Text style={[styles.infoSubValue, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              participants
            </Text>
          </View>
        </View>

        {/* Description Card */}
        {course.description && (
          <View style={[styles.contentCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
            <Text style={[styles.contentLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              ABOUT THIS COURSE
            </Text>
            <Text style={[styles.contentText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {course.description}
            </Text>
          </View>
        )}

        {/* Booking Buttons / Participants List for Coaches */}
        {user && (
          <View style={styles.bookingContainer}>
            {isCoach ? (
              // Coach View - Show Bookings and Waitlist
              <View>
                {/* Booked Participants */}
                <View style={[styles.participantsCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
                  <View style={styles.participantsHeader}>
                    <View style={styles.participantsHeaderLeft}>
                      <Ionicons name="checkmark-circle" size={24} color="#10B981" />
                      <Text style={[styles.participantsTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                        Enrolled Participants
                      </Text>
                    </View>
                    <View style={[styles.countBadge, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
                      <Text style={[styles.countText, { color: '#10B981' }]}>
                        {courseBookings.length}
                      </Text>
                    </View>
                  </View>

                  {loadingParticipants ? (
                    <View style={styles.participantsLoading}>
                      <ActivityIndicator size="small" color={COLORS.primary} />
                    </View>
                  ) : courseBookings.length > 0 ? (
                    <View style={styles.participantsList}>
                      {courseBookings.map((booking, index) => (
                        <View 
                          key={booking.id} 
                          style={[
                            styles.participantItem,
                            { borderBottomColor: dark ? COLORS.dark3 : '#E8ECF4' },
                            index === courseBookings.length - 1 && { borderBottomWidth: 0 }
                          ]}
                        >
                          <View style={[styles.participantAvatar, { backgroundColor: COLORS.primary }]}>
                            <Text style={styles.participantAvatarText}>
                              {(booking as any).user?.name?.charAt(0).toUpperCase() || 'U'}
                            </Text>
                          </View>
                          <View style={styles.participantInfo}>
                            <Text style={[styles.participantName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                              {(booking as any).user?.name || 'Unknown User'}
                            </Text>
                            <Text style={[styles.participantEmail, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                              {(booking as any).user?.email || 'No email'}
                            </Text>
                          </View>
                          <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                        </View>
                      ))}
                    </View>
                  ) : (
                    <View style={styles.emptyParticipants}>
                      <Ionicons name="people-outline" size={32} color={dark ? COLORS.gray3 : COLORS.gray} />
                      <Text style={[styles.emptyParticipantsText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        No participants yet
                      </Text>
                    </View>
                  )}
                </View>

                {/* Waitlist */}
                {courseWaitlist.length > 0 && (
                  <View style={[styles.participantsCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
                    <View style={styles.participantsHeader}>
                      <View style={styles.participantsHeaderLeft}>
                        <Ionicons name="time" size={24} color="#FFA726" />
                        <Text style={[styles.participantsTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                          Waitlist
                        </Text>
                      </View>
                      <View style={[styles.countBadge, { backgroundColor: 'rgba(255, 167, 38, 0.15)' }]}>
                        <Text style={[styles.countText, { color: '#FFA726' }]}>
                          {courseWaitlist.length}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.participantsList}>
                      {courseWaitlist.map((entry, index) => (
                        <View 
                          key={entry.id} 
                          style={[
                            styles.participantItem,
                            { borderBottomColor: dark ? COLORS.dark3 : '#E8ECF4' },
                            index === courseWaitlist.length - 1 && { borderBottomWidth: 0 }
                          ]}
                        >
                          <View style={[styles.participantAvatar, { backgroundColor: '#FFA726' }]}>
                            <Text style={styles.participantAvatarText}>
                              {(entry as any).user?.name?.charAt(0).toUpperCase() || 'U'}
                            </Text>
                          </View>
                          <View style={styles.participantInfo}>
                            <Text style={[styles.participantName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                              {(entry as any).user?.name || 'Unknown User'}
                            </Text>
                            <Text style={[styles.participantEmail, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                              Position #{entry.position}
                            </Text>
                          </View>
                          <Ionicons name="time" size={20} color="#FFA726" />
                        </View>
                      ))}
                    </View>
                  </View>
                )}
              </View>
            ) : isBooked() ? (
              <View style={[styles.bookedCard, { backgroundColor: 'rgba(76, 175, 80, 0.1)' }]}>
                <Ionicons name="checkmark-circle" size={48} color="#4CAF50" />
                <Text style={styles.bookedTitle}>You're Enrolled!</Text>
                <Text style={[styles.bookedSubtitle, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  See you in class
                </Text>
              </View>
            ) : isWaitlisted() ? (
              <View style={[styles.bookedCard, { backgroundColor: 'rgba(255, 167, 38, 0.1)' }]}>
                <Ionicons name="time" size={48} color="#FFA726" />
                <Text style={[styles.bookedTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                  On Waitlist
                </Text>
                <Text style={[styles.bookedSubtitle, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  We'll notify you if a spot opens
                </Text>
              </View>
            ) : (
              <View style={styles.bookingButtons}>
                <TouchableOpacity
                  style={[styles.bookButton, { opacity: bookingLoading ? 0.7 : 1 }]}
                  onPress={handleBooking}
                  disabled={bookingLoading}
                >
                  {bookingLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="add-circle-outline" size={24} color="#FFFFFF" />
                      <Text style={styles.bookButtonText}>Book This Course</Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.waitlistButton, { borderColor: '#FF6B6B' }]}
                  onPress={handleJoinWaitlist}
                  disabled={bookingLoading}
                >
                  <Ionicons name="time-outline" size={24} color="#FF6B6B" />
                  <Text style={[styles.waitlistButtonText, { color: '#FF6B6B' }]}>
                    Join Waitlist
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: 40,
  },
  heroContainer: {
    width: width,
    height: 380,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '70%',
    justifyContent: 'flex-end',
  },
  heroContent: {
    padding: 24,
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 12,
    gap: 6,
  },
  heroBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 12,
    lineHeight: 36,
  },
  bookingStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
  },
  bookingStatusText: {
    color: '#4CAF50',
    fontSize: 13,
    fontWeight: '600',
  },
  actionsContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  actionDivider: {
    width: 1,
    height: '100%',
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },
  infoCard: {
    flex: 1,
    minWidth: '47%',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 2,
  },
  infoSubValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  contentCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  contentLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 12,
  },
  contentText: {
    fontSize: 16,
    lineHeight: 26,
  },
  bookingContainer: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  bookedCard: {
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  bookedTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#4CAF50',
  },
  bookedSubtitle: {
    fontSize: 15,
    textAlign: 'center',
  },
  bookingButtons: {
    gap: 12,
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B6B',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  waitlistButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 2,
    gap: 10,
  },
  waitlistButtonText: {
    fontSize: 17,
    fontWeight: '700',
  },
  participantsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  participantsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  participantsHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  participantsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  countBadge: {
    minWidth: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  countText: {
    fontSize: 14,
    fontWeight: '700',
  },
  participantsLoading: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  participantsList: {
    gap: 0,
  },
  participantItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  participantAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  participantAvatarText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  participantEmail: {
    fontSize: 13,
  },
  emptyParticipants: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyParticipantsText: {
    fontSize: 14,
  },
});