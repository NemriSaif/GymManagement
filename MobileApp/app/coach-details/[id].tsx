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
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, FONTS, icons } from '../../constants';
import { coachService, Coach, CoachReview } from '../../services/coach';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalSearchParams, router } from 'expo-router';
import Header from '../../components/Header';

function CoachDetailsScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const { id } = useLocalSearchParams();
  const [coach, setCoach] = useState<Coach | null>(null);
  const [reviews, setReviews] = useState<CoachReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [hiringLoading, setHiringLoading] = useState(false);
  const [showHireModal, setShowHireModal] = useState(false);
  const [hireMessage, setHireMessage] = useState('');

  useEffect(() => {
    if (id) {
      loadCoachDetails();
      loadCoachReviews();
    }
  }, [id]);

  const loadCoachDetails = async () => {
    try {
      setLoading(true);
      console.log('Loading coach details for ID:', id);

      // Note: Backend doesn't have individual coach details endpoint yet
      // TODO: Uncomment when backend adds GET /api/coaches/:id endpoint
      // const result = await coachService.getCoachById(id as string);
      // console.log('Coach details result:', result);

      // if (result.success) {
      //   setCoach(result.data);
      // } else {
      //   console.log('Failed to load coach details:', result.message);
      //   Alert.alert('Error', 'Failed to load coach details');
      //   router.back();
      // }

      // For now, create a basic coach object with available data
      // In a real implementation, you'd fetch this from the backend
      setCoach({
        id: id as string,
        user_id: id as string,
        name: 'Coach Name', // This would come from backend
        email: 'coach@example.com', // This would come from backend
        is_blocked: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });

    } catch (error) {
      console.error('Error loading coach details:', error);
      Alert.alert('Error', 'Failed to load coach details');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const loadCoachReviews = async () => {
    try {
      setReviewsLoading(true);
      console.log('Loading coach reviews for ID:', id);

      // Note: Backend doesn't have reviews endpoint yet
      // TODO: Uncomment when backend adds reviews functionality
      // const result = await coachService.getCoachReviews(id as string);
      // console.log('Coach reviews result:', result);

      // if (result.success) {
      //   setReviews(result.data);
      // }

      // For now, show empty reviews
      setReviews([]);
    } catch (error) {
      console.error('Error loading coach reviews:', error);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleHireCoach = async () => {
    if (!user) {
      Alert.alert('Error', 'Please log in to hire a coach');
      return;
    }

    if (!coach) return;

    setHiringLoading(true);
    try {
      const result = await coachService.sendHiringRequest(coach.id);

      if (result.success) {
        Alert.alert(
          'Success',
          'Hiring request sent successfully! The coach will review your request.',
          [
            {
              text: 'View Status',
              onPress: () => router.push('/coach-requests')
            },
            { text: 'OK' }
          ]
        );
        setShowHireModal(false);
        setHireMessage('');
      } else {
        Alert.alert('Error', result.message || 'Failed to send hiring request');
      }
    } catch (error) {
      console.error('Hiring error:', error);
      Alert.alert('Error', 'Failed to send hiring request. Please try again.');
    } finally {
      setHiringLoading(false);
    }
  };

  const renderCoachHeader = () => {
    if (!coach) return null;

    return (
      <View style={[
        styles.coachHeader,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <View style={styles.coachProfile}>
          <Image
            source={icons.user}
            style={styles.coachAvatar}
          />
          <View style={styles.coachInfo}>
            <Text style={[
              styles.coachName,
              { color: dark ? COLORS.white : COLORS.greyscale900 }
            ]}>
              {coach.name}
            </Text>
            <Text style={[
              styles.emailText,
              { color: dark ? COLORS.gray3 : COLORS.gray }
            ]}>
              {coach.email}
            </Text>
            {coach.phone_number && (
              <Text style={[
                styles.phoneText,
                { color: dark ? COLORS.gray3 : COLORS.gray }
              ]}>
                {coach.phone_number}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.coachStats}>
          <View style={styles.statItem}>
            <Text style={[
              styles.statValue,
              { color: dark ? COLORS.white : COLORS.greyscale900 }
            ]}>
              Active
            </Text>
            <Text style={[
              styles.statLabel,
              { color: dark ? COLORS.gray3 : COLORS.gray }
            ]}>
              Status
            </Text>
          </View>
          <View style={styles.statItem}>
            <Text style={[
              styles.statValue,
              { color: dark ? COLORS.white : COLORS.greyscale900 }
            ]}>
              Available
            </Text>
            <Text style={[
              styles.statLabel,
              { color: dark ? COLORS.gray3 : COLORS.gray }
            ]}>
              For Hire
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const renderCoachBio = () => {
    if (!coach) return null;

    return (
      <View style={[
        styles.section,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          About {coach.name}
        </Text>
        <Text style={[
          styles.bioText,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          Coach profile information will be available when the backend is updated with additional fields like bio, specializations, experience, etc.
        </Text>
      </View>
    );
  };

  const renderSpecializations = () => {
    if (!coach) return null;

    return (
      <View style={[
        styles.section,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          Specializations
        </Text>
        <Text style={[
          styles.bioText,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          Specializations will be available when the backend is updated.
        </Text>
      </View>
    );
  };

  const renderCertifications = () => {
    if (!coach) return null;

    return (
      <View style={[
        styles.section,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          Certifications
        </Text>
        <Text style={[
          styles.bioText,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          Certifications will be available when the backend is updated.
        </Text>
      </View>
    );
  };

  const renderLanguages = () => {
    if (!coach) return null;

    return (
      <View style={[
        styles.section,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          Languages
        </Text>
        <Text style={[
          styles.bioText,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          Languages will be available when the backend is updated.
        </Text>
      </View>
    );
  };

  const renderReviews = () => {
    return (
      <View style={[
        styles.section,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          Reviews
        </Text>
        <Text style={[
          styles.bioText,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          Reviews will be available when the backend is updated with review functionality.
        </Text>
      </View>
    );
  };

  const renderHireModal = () => {
    if (!showHireModal || !coach) return null;

    return (
      <View style={styles.modalOverlay}>
        <View style={[
          styles.modalContent,
          { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
        ]}>
          <Text style={[
            styles.modalTitle,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Hire {coach.name}
          </Text>

          <Text style={[
            styles.modalSubtitle,
            { color: dark ? COLORS.gray3 : COLORS.gray }
          ]}>
            Send a hiring request to this coach
          </Text>

          <TextInput
            style={[
              styles.messageInput,
              {
                backgroundColor: dark ? COLORS.dark2 : COLORS.secondaryWhite,
                color: dark ? COLORS.white : COLORS.greyscale900
              }
            ]}
            placeholder="Optional message to the coach..."
            placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
            multiline
            numberOfLines={4}
            value={hireMessage}
            onChangeText={setHireMessage}
          />

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[
                styles.modalButton,
                styles.cancelButton,
                { borderColor: COLORS.gray }
              ]}
              onPress={() => {
                setShowHireModal(false);
                setHireMessage('');
              }}
            >
              <Text style={[styles.modalButtonText, { color: COLORS.gray }]}>
                Cancel
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalButton,
                styles.confirmButton,
                { backgroundColor: COLORS.primary }
              ]}
              onPress={handleHireCoach}
              disabled={hiringLoading}
            >
              {hiringLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Text style={styles.modalButtonText}>
                  Send Request
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderActionButtons = () => {
    if (!coach) return null;

    return (
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.viewProfileButton,
            { borderColor: COLORS.primary }
          ]}
          onPress={() => {/* Navigate to full profile */}}
        >
          <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>
            View Full Profile
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.actionButton,
            styles.hireButton,
            { backgroundColor: COLORS.primary }
          ]}
          onPress={() => setShowHireModal(true)}
        >
          <Text style={styles.actionButtonText}>
            Hire Coach
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <Header title="Coach Details" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[
            styles.loadingText,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Loading coach details...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!coach) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
        <Header title="Coach Details" />
        <View style={styles.errorContainer}>
          <Text style={[
            styles.errorText,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Coach not found
          </Text>
          <TouchableOpacity
            style={[styles.backButton, { backgroundColor: COLORS.primary }]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
      <Header title="Coach Details" />

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderCoachHeader()}
        {renderCoachBio()}
        {renderSpecializations()}
        {renderCertifications()}
        {renderLanguages()}
        {renderReviews()}
      </ScrollView>

      {renderActionButtons()}
      {renderHireModal()}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  coachHeader: {
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  coachProfile: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  coachAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  coachInfo: {
    flex: 1,
  },
  coachName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  starIcon: {
    width: 18,
    height: 18,
    marginRight: 6,
  },
  ratingText: {
    fontSize: 14,
  },
  experienceText: {
    fontSize: 14,
  },
  coachStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  rateContainer: {
    alignItems: 'center',
  },
  hourlyRate: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  rateLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  section: {
    padding: 20,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  bioText: {
    fontSize: 16,
    lineHeight: 24,
  },
  noBioText: {
    fontSize: 16,
    fontStyle: 'italic',
  },
  specializationsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specializationBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  specializationText: {
    fontSize: 14,
    fontWeight: '500',
  },
  certificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  certificationIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  certificationText: {
    fontSize: 16,
    flex: 1,
  },
  languagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  languageBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  languageText: {
    fontSize: 14,
    fontWeight: '500',
  },
  reviewItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '600',
  },
  reviewRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reviewStarIcon: {
    width: 16,
    height: 16,
    marginRight: 4,
  },
  reviewRatingText: {
    fontSize: 14,
    fontWeight: '600',
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewDate: {
    fontSize: 12,
  },
  noReviewsText: {
    fontSize: 16,
    fontStyle: 'italic',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewProfileButton: {
    borderWidth: 1,
  },
  hireButton: {
    // backgroundColor is set dynamically
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 16,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 16,
    marginBottom: 16,
  },
  messageInput: {
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    marginBottom: 20,
    minHeight: 100,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  confirmButton: {
    // backgroundColor is set dynamically
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emailText: {
    fontSize: 14,
    marginTop: 2,
  },
  phoneText: {
    fontSize: 14,
    marginTop: 2,
  },
});

export default CoachDetailsScreen;