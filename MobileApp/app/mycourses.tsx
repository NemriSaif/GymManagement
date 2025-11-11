import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS, images } from '../constants';
import PageErrorBoundary from '../components/PageErrorBoundary';
import { coursesService, Course } from '../services/courses';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';

function MyCoursesScreenContent() {
  const { colors, dark } = useTheme();
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (user?.id) {
      loadMyCourses();
    }
  }, [user]);

  const loadMyCourses = async () => {
    if (!user?.id) {
      setCourses([]);
      return;
    }

    setLoading(true);
    try {
      const response = await coursesService.getCoursesByCoach(user.id, { upcoming_only: false });
      if (response.success && response.data?.courses) {
        setCourses(response.data.courses);
      } else {
        setCourses([]);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      setCourses([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMyCourses();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getImageForCourse = (item: Course, index: number) => {
    if (item.banner_url) {
      return { uri: item.banner_url };
    }
    const courseImages = [images.workout1, images.workout2, images.workout3, images.workout4, images.workout5, images.workout6];
    return courseImages[index % courseImages.length];
  };

  const renderCourseCard = ({ item, index }: { item: Course; index: number }) => {
    const textColor = dark ? COLORS.white : COLORS.greyscale900;
    const subtextColor = dark ? COLORS.gray3 : COLORS.gray;
    const cardBg = dark ? COLORS.dark2 : COLORS.white;

    return (
      <View style={[styles.courseCard, { backgroundColor: cardBg }]}>
        <Image
          source={getImageForCourse(item, index)}
          style={styles.courseImage}
          resizeMode="cover"
        />
        <View style={styles.courseContent}>
          <View style={styles.courseBadge}>
            <Ionicons name="fitness-outline" size={10} color="#FFFFFF" />
            <Text style={styles.badgeText}>{item.category?.toUpperCase() || 'COURSE'}</Text>
          </View>

          <Text style={[styles.courseTitle, { color: textColor }]} numberOfLines={2}>
            {item.title}
          </Text>

          {item.description && (
            <Text style={[styles.courseDescription, { color: subtextColor }]} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          <View style={styles.courseDetails}>
            <View style={styles.detailRow}>
              <Ionicons name="calendar-outline" size={14} color={subtextColor} />
              <Text style={[styles.detailText, { color: subtextColor }]}>
                {formatDate(item.start_date)}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={14} color={subtextColor} />
              <Text style={[styles.detailText, { color: subtextColor }]}>
                {formatTime(item.start_time)}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="people-outline" size={14} color={subtextColor} />
              <Text style={[styles.detailText, { color: subtextColor }]}>
                {item.max_participants} max
              </Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.viewDetailsButton}
            onPress={() => router.push(`/courses/${item.id}`)}
          >
            <Text style={styles.viewDetailsText}>View Details</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={[styles.loadingText, { color: colors.text }]}>Loading courses...</Text>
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
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={textColor} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, { color: textColor }]}>My Courses</Text>
          <Text style={[styles.headerSubtitle, { color: subtextColor }]}>
            Courses you're teaching
          </Text>
        </View>
        <View style={styles.backButton} />
      </View>

      {courses.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={[styles.emptyIconCircle, { backgroundColor: dark ? '#374151' : '#f3f4f6' }]}>
            <Ionicons name="book-outline" size={48} color={subtextColor} />
          </View>
          <Text style={[styles.emptyTitle, { color: textColor }]}>No courses yet</Text>
          <Text style={[styles.emptySubtitle, { color: subtextColor }]}>
            Your assigned courses will appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={courses}
          keyExtractor={(item) => item.id}
          renderItem={renderCourseCard}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#3b82f6']} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </SafeAreaView>
  );
}

export default function MyCoursesScreen() {
  return (
    <PageErrorBoundary>
      <MyCoursesScreenContent />
    </PageErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centerContent: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1 },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center' },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  listContent: { padding: 16, paddingBottom: 32 },
  courseCard: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  courseImage: {
    width: '100%',
    height: 180,
  },
  courseContent: {
    padding: 16,
  },
  courseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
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
  courseDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  courseDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  detailText: {
    fontSize: 13,
  },
  viewDetailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 102, 204, 0.1)',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  viewDetailsText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyIconCircle: { width: 96, height: 96, borderRadius: 48, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyTitle: { fontSize: 20, fontWeight: '600', marginBottom: 8 },
  emptySubtitle: { fontSize: 15, textAlign: 'center', lineHeight: 22 },
});
