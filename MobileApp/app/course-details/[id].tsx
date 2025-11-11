import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, images } from '../../constants';
import { coursesService, CourseParticipantsResponse, Participant } from '../../services/courses';
import { API_BASE_URL } from '../../services/api';

export default function CourseDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, dark } = useTheme();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CourseParticipantsResponse['data'] | null>(null);

  const backgroundColor = colors?.background || '#ffffff';
  const textColor = dark ? COLORS.white : COLORS.greyscale900;
  const cardColor = dark ? COLORS.greyScale800 : COLORS.white;

  useEffect(() => {
    if (id) {
      loadCourseDetails();
    }
  }, [id]);

  const loadCourseDetails = async () => {
    try {
      setLoading(true);
      const response = await coursesService.getCourseParticipants(id as string);
      console.log('Course participants response:', response);
      
      if (response.success) {
        setData(response.data);
      }
    } catch (error) {
      console.error('Error loading course details:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAbsoluteAvatarUrl = (avatarUrl?: string) => {
    if (!avatarUrl) return undefined;
    
    let finalUrl: string;
    
    if (avatarUrl.match(/^https?:\/\//)) {
      finalUrl = avatarUrl.replace(/http:\/\/(192\.168\.\d+\.\d+|localhost):3001/, API_BASE_URL);
    } else if (avatarUrl.startsWith('/')) {
      finalUrl = `${API_BASE_URL}${avatarUrl}`;
    } else {
      finalUrl = `${API_BASE_URL}/${avatarUrl}`;
    }
    
    // Remove /api/ from the path if present
    finalUrl = finalUrl.replace('/api/uploads/', '/uploads/');
    
    return finalUrl;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`1970-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderParticipant = (participant: Participant, index: number) => {
    const avatarUrl = getAbsoluteAvatarUrl(participant.user.avatar);
    
    return (
      <View key={participant.id} style={[styles.participantCard, { backgroundColor: cardColor }]}>
        <View style={styles.participantHeader}>
          <Image
            source={avatarUrl ? { uri: avatarUrl } : images.user1}
            style={styles.participantAvatar}
            defaultSource={images.user1}
          />
          <View style={styles.participantInfo}>
            <Text style={[styles.participantName, { color: textColor }]}>
              {participant.user.name}
            </Text>
            <Text style={[styles.participantEmail, { color: COLORS.greyscale600 }]}>
              {participant.user.email}
            </Text>
            {participant.user.phone && (
              <Text style={[styles.participantPhone, { color: COLORS.greyscale600 }]}>
                📞 {participant.user.phone}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.participantMeta}>
          <Text style={[styles.participantNumber, { color: COLORS.primary }]}>
            #{index + 1}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <Stack.Screen 
          options={{
            title: 'Course Details',
            headerStyle: { backgroundColor },
            headerTintColor: textColor,
          }}
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.loadingText, { color: textColor }]}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        <Stack.Screen 
          options={{
            title: 'Course Details',
            headerStyle: { backgroundColor },
            headerTintColor: textColor,
          }}
        />
        <View style={styles.centerContainer}>
          <Text style={[styles.errorText, { color: textColor }]}>
            Course not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const { course, participants, waitlist, stats } = data;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <Stack.Screen 
        options={{
          title: course.title,
          headerStyle: { backgroundColor },
          headerTintColor: textColor,
        }}
      />
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Course Info Card */}
        <View style={[styles.courseCard, { backgroundColor: cardColor }]}>
          <Text style={[styles.courseTitle, { color: textColor }]}>
            {course.title}
          </Text>
          
          {course.description && (
            <Text style={[styles.courseDescription, { color: COLORS.greyscale600 }]}>
              {course.description}
            </Text>
          )}

          <View style={styles.courseDetails}>
            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: COLORS.greyscale600 }]}>
                📅 Date:
              </Text>
              <Text style={[styles.detailValue, { color: textColor }]}>
                {formatDate(course.start_date)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: COLORS.greyscale600 }]}>
                🕐 Time:
              </Text>
              <Text style={[styles.detailValue, { color: textColor }]}>
                {formatTime(course.start_time)} - {formatTime(course.end_time)}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <Text style={[styles.detailLabel, { color: COLORS.greyscale600 }]}>
                📊 Status:
              </Text>
              <Text style={[styles.statusBadge, { 
                backgroundColor: course.status === 'scheduled' ? COLORS.primary : 
                                course.status === 'completed' ? COLORS.success : 
                                COLORS.error,
                color: COLORS.white 
              }]}>
                {course.status ? course.status.toUpperCase() : 'SCHEDULED'}
              </Text>
            </View>
          </View>

          {/* Stats */}
          <View style={styles.statsContainer}>
            <View style={[styles.statCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.gray }]}>
              <Text style={[styles.statNumber, { color: COLORS.primary }]}>
                {stats.total_participants}
              </Text>
              <Text style={[styles.statLabel, { color: textColor }]}>
                Participants
              </Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.gray }]}>
              <Text style={[styles.statNumber, { color: COLORS.warning }]}>
                {stats.total_waitlist}
              </Text>
              <Text style={[styles.statLabel, { color: textColor }]}>
                Waitlist
              </Text>
            </View>

            <View style={[styles.statCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.gray }]}>
              <Text style={[styles.statNumber, { color: COLORS.success }]}>
                {stats.available_spots}
              </Text>
              <Text style={[styles.statLabel, { color: textColor }]}>
                Available
              </Text>
            </View>
          </View>
        </View>

        {/* Participants Section */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: textColor }]}>
            Participants ({participants.length}/{course.max_participants})
          </Text>
          
          {participants.length > 0 ? (
            participants.map((participant, index) => renderParticipant(participant, index))
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: cardColor }]}>
              <Text style={[styles.emptyText, { color: COLORS.greyscale600 }]}>
                No participants yet
              </Text>
            </View>
          )}
        </View>

        {/* Waitlist Section */}
        {waitlist.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              Waitlist ({waitlist.length})
            </Text>
            
            {waitlist.map((participant, index) => (
              <View key={participant.id} style={[styles.participantCard, styles.waitlistCard, { backgroundColor: cardColor }]}>
                <View style={styles.participantHeader}>
                  <Image
                    source={participant.user.avatar ? { uri: getAbsoluteAvatarUrl(participant.user.avatar) } : images.user1}
                    style={styles.participantAvatar}
                    defaultSource={images.user1}
                  />
                  <View style={styles.participantInfo}>
                    <Text style={[styles.participantName, { color: textColor }]}>
                      {participant.user.name}
                    </Text>
                    <Text style={[styles.participantEmail, { color: COLORS.greyscale600 }]}>
                      {participant.user.email}
                    </Text>
                    {participant.user.phone && (
                      <Text style={[styles.participantPhone, { color: COLORS.greyscale600 }]}>
                        📞 {participant.user.phone}
                      </Text>
                    )}
                  </View>
                </View>
                <View style={styles.participantMeta}>
                  <Text style={[styles.waitlistBadge, { color: COLORS.warning }]}>
                    Waiting #{index + 1}
                  </Text>
                </View>
              </View>
            ))}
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
  },
  courseCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  courseTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  courseDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  courseDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    width: 80,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  participantCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  waitlistCard: {
    borderLeftWidth: 3,
    borderLeftColor: COLORS.warning,
  },
  participantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  participantAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  participantInfo: {
    flex: 1,
  },
  participantName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  participantEmail: {
    fontSize: 13,
    marginBottom: 2,
  },
  participantPhone: {
    fontSize: 12,
  },
  participantMeta: {
    alignItems: 'flex-end',
  },
  participantNumber: {
    fontSize: 18,
    fontWeight: '700',
  },
  waitlistBadge: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyCard: {
    padding: 30,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
});
