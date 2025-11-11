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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, images } from '../../constants';
import { eventService, Event } from '../../services/content';
import { useAuth } from '../../contexts/AuthContext';
import { useLocalSearchParams, router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function EventDetailScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const { id } = useLocalSearchParams();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [isRsvped, setIsRsvped] = useState(false);

  useEffect(() => {
    if (id) {
      loadEventDetail();
      if (user) {
        checkRsvpStatus();
      }
    }
  }, [id, user]);

  const loadEventDetail = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Loading event detail for ID:', id);

      // Get all events and find the specific item
      const result = await eventService.getAllEvents();
      console.log('Events list result:', result);

      if (result.success && result.data) {
        // Handle both array and paginated response formats
        const eventsArray = Array.isArray(result.data) 
          ? result.data 
          : (result.data as any)?.courses || [];
        const foundEvent = eventsArray.find((item: Event) => item.id === id);
        if (foundEvent) {
          setEvent(foundEvent);
          console.log('Found event:', foundEvent);
        } else {
          setError('Event not found');
        }
      } else if (Array.isArray(result)) {
        const foundEvent = result.find((item: Event) => item.id === id);
        if (foundEvent) {
          setEvent(foundEvent);
          console.log('Found event from array:', foundEvent);
        } else {
          setError('Event not found');
        }
      } else {
        setError('Failed to load event details');
      }
    } catch (err) {
      console.error('Error loading event detail:', err);
      setError('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const checkRsvpStatus = async () => {
    try {
      const storedRsvps = await AsyncStorage.getItem(`user_rsvps_${user?.id}`);
      if (storedRsvps) {
        const rsvpArray = JSON.parse(storedRsvps);
        setIsRsvped(rsvpArray.includes(id));
      }
    } catch (error) {
      console.error('Error checking RSVP status:', error);
    }
  };

  const handleRsvp = async () => {
    if (!user) {
      Alert.alert('Error', 'Please log in to RSVP for events');
      return;
    }

    setRsvpLoading(true);
    try {
      const storedRsvps = await AsyncStorage.getItem(`user_rsvps_${user.id}`);
      let rsvpArray: string[] = storedRsvps ? JSON.parse(storedRsvps) : [];

      if (isRsvped) {
        // Remove RSVP
        rsvpArray = rsvpArray.filter(rsvpId => rsvpId !== id);
        setIsRsvped(false);
        Alert.alert('Success', 'RSVP cancelled successfully!');
      } else {
        // Add RSVP
        rsvpArray.push(id as string);
        setIsRsvped(true);
        Alert.alert('Success', 'RSVP confirmed successfully!');
      }

      // Save to local storage
      await AsyncStorage.setItem(`user_rsvps_${user.id}`, JSON.stringify(rsvpArray));
    } catch (error) {
      console.error('RSVP error:', error);
      Alert.alert('Error', 'Failed to update RSVP. Please try again.');
    } finally {
      setRsvpLoading(false);
    }
  };

  const getImageForEvent = (event: Event) => {
    if (event.banner_url) {
      return { uri: event.banner_url };
    }
    const eventImages = [images.main1, images.main2, images.main3, images.main4, images.main5, images.main6, images.main7];
    return eventImages[0]; // Use first image as fallback
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRelativeDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = date.getTime() - now.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Tomorrow';
    if (diffInDays > 0 && diffInDays < 7) return `In ${diffInDays} days`;
    return formatDate(dateString);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${event?.title}\n\n${event?.description}\n\n${formatDate(event?.date)} at ${formatTime(event?.date)}\n${event?.location || ''}`,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7B68EE" />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading event...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !event) {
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
            {error || 'Event not found'}
          </Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadEventDetail}>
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
            source={getImageForEvent(event)}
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
                <Ionicons name="calendar" size={14} color="#FFFFFF" />
                <Text style={styles.heroBadgeText}>EVENT</Text>
              </View>
              <Text style={styles.heroTitle} numberOfLines={3}>
                {event.title}
              </Text>
              <View style={styles.heroMeta}>
                <Ionicons name="time-outline" size={16} color="#FFFFFF" />
                <Text style={styles.heroMetaText}>{getRelativeDate(event.date)}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Action Buttons */}
        <View style={[styles.actionsContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <TouchableOpacity style={styles.actionButton} onPress={handleShare}>
            <Ionicons name="share-social-outline" size={24} color="#7B68EE" />
            <Text style={[styles.actionText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>Share</Text>
          </TouchableOpacity>
          <View style={[styles.actionDivider, { backgroundColor: dark ? COLORS.dark3 : '#E8ECF4' }]} />
          <TouchableOpacity style={styles.actionButton}>
            <Ionicons name="bookmark-outline" size={24} color="#7B68EE" />
            <Text style={[styles.actionText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>Save</Text>
          </TouchableOpacity>
        </View>

        {/* Event Info Cards */}
        <View style={styles.infoGrid}>
          {/* Date & Time Card */}
          <View style={[styles.infoCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
            <View style={[styles.iconCircle, { backgroundColor: 'rgba(123, 104, 238, 0.1)' }]}>
              <Ionicons name="calendar-outline" size={24} color="#7B68EE" />
            </View>
            <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Date & Time</Text>
            <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {formatDate(event.date)}
            </Text>
            <Text style={[styles.infoSubValue, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatTime(event.date)}
            </Text>
          </View>

          {/* Location Card */}
          {event.location && (
            <View style={[styles.infoCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
              <View style={[styles.iconCircle, { backgroundColor: 'rgba(123, 104, 238, 0.1)' }]}>
                <Ionicons name="location-outline" size={24} color="#7B68EE" />
              </View>
              <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Location</Text>
              <Text
                style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                numberOfLines={2}
              >
                {event.location}
              </Text>
            </View>
          )}
        </View>

        {/* Capacity Card */}
        {event.max_participants && (
          <View style={[styles.capacityCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
            <View style={styles.capacityHeader}>
              <View style={styles.capacityLeft}>
                <View style={[styles.iconCircle, { backgroundColor: 'rgba(123, 104, 238, 0.1)' }]}>
                  <Ionicons name="people-outline" size={24} color="#7B68EE" />
                </View>
                <View>
                  <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    Capacity
                  </Text>
                  <Text style={[styles.capacityValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {event.max_participants} attendees
                  </Text>
                </View>
              </View>
              <View style={[styles.availableBadge, { backgroundColor: 'rgba(76, 175, 80, 0.1)' }]}>
                <Text style={styles.availableText}>Available</Text>
              </View>
            </View>
          </View>
        )}

        {/* Description Card */}
        {event.description && (
          <View style={[styles.contentCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
            <Text style={[styles.contentLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              ABOUT THIS EVENT
            </Text>
            <Text style={[styles.contentText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {event.description}
            </Text>
          </View>
        )}

        {/* RSVP Button */}
        {user && (
          <View style={styles.rsvpContainer}>
            <TouchableOpacity
              style={[styles.rsvpButton, { backgroundColor: isRsvped ? '#4CAF50' : '#7B68EE' }]}
              onPress={handleRsvp}
              disabled={rsvpLoading}
            >
              {rsvpLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name={isRsvped ? 'checkmark-circle' : 'calendar'}
                    size={24}
                    color="#FFFFFF"
                  />
                  <Text style={styles.rsvpButtonText}>
                    {isRsvped ? "You're RSVP'd" : 'RSVP for Event'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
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
    backgroundColor: '#7B68EE',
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
    backgroundColor: '#7B68EE',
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
  heroMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroMetaText: {
    color: '#FFFFFF',
    fontSize: 14,
    opacity: 0.9,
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
  capacityCard: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  capacityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  capacityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  capacityValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  availableBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  availableText: {
    color: '#4CAF50',
    fontSize: 12,
    fontWeight: '700',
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
  rsvpContainer: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  rsvpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  rsvpButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});