import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Image, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS, images } from '../constants';
import { eventService, Event } from '../services/content';
import { router } from 'expo-router';
import { useAuth } from '../contexts/AuthContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function EventsScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [rsvpLoading, setRsvpLoading] = useState<string | null>(null);
  const [myRsvps, setMyRsvps] = useState<Set<string>>(new Set());

  const getImageForEvent = (item: Event, index: number) => {
    if (item.banner_url) {
      return { uri: item.banner_url };
    }
    const eventImages = [images.main1, images.main2, images.main3, images.main4, images.main5, images.main6, images.main7];
    return eventImages[index % eventImages.length];
  };
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadEvents();
    if (user) {
      loadMyRsvps();
    }
  }, [user]);

  useEffect(() => {
    filterEvents();
  }, [events, searchQuery]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const result = await eventService.getAllEvents();
      console.log('Events page - Raw API result type:', Array.isArray(result) ? 'array' : typeof result);
      
      // Handle different response formats
      let eventsData: Event[] = [];
      
      if (Array.isArray(result)) {
        // Response is directly an array
        eventsData = result;
        console.log('Events page - Got array directly, count:', eventsData.length);
      } else if (result && typeof result === 'object') {
        // Response is wrapped in {success, data}
        const response = result as any;
        if (response.success && response.data) {
          eventsData = Array.isArray(response.data) ? response.data : [];
          console.log('Events page - Got wrapped response, count:', eventsData.length);
        }
      }
      
      console.log('Events page - Setting events, count:', eventsData.length);
      setEvents(eventsData);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMyRsvps = async () => {
    try {
      // For now, load RSVPs from local storage
      // This can be replaced with API call when backend support is added
      const storedRsvps = await AsyncStorage.getItem(`user_rsvps_${user?.id}`);
      if (storedRsvps) {
        const rsvpArray = JSON.parse(storedRsvps);
        setMyRsvps(new Set(rsvpArray));
      }
    } catch (error) {
      console.error('Error loading RSVPs:', error);
    }
  };

  const handleRsvp = async (eventId: string) => {
    if (!user) {
      Alert.alert('Error', 'Please log in to RSVP for events');
      return;
    }

    setRsvpLoading(eventId);
    try {
      const newRsvps = new Set(myRsvps);
      if (newRsvps.has(eventId)) {
        newRsvps.delete(eventId);
        Alert.alert('Success', 'RSVP cancelled successfully!');
      } else {
        newRsvps.add(eventId);
        Alert.alert('Success', 'RSVP confirmed successfully!');
      }

      setMyRsvps(newRsvps);
      
      // Save to local storage
      await AsyncStorage.setItem(`user_rsvps_${user.id}`, JSON.stringify(Array.from(newRsvps)));
    } catch (error) {
      console.error('RSVP error:', error);
      Alert.alert('Error', 'Failed to update RSVP. Please try again.');
    } finally {
      setRsvpLoading(null);
    }
  };

  const isRsvped = (eventId: string) => {
    return myRsvps.has(eventId);
  };

  const filterEvents = () => {
    let filtered = events;

    // Filter out past events - only show upcoming events
    const now = new Date();
    console.log('Filtering events - Current time:', now.toISOString());
    console.log('Total events before filter:', events.length);
    
    filtered = filtered.filter(item => {
      const eventDate = new Date(item.date);
      const isPast = eventDate < now;
      console.log(`Event: ${item.title}, Date: ${eventDate.toISOString()}, Is Past: ${isPast}`);
      return eventDate >= now; // Only show events that haven't passed
    });
    
    console.log('Events after date filter:', filtered.length);

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (item.location && item.location.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Sort by event date (ascending - nearest first)
    filtered.sort((a, b) => {
      const aDate = new Date(a.date);
      const bDate = new Date(b.date);
      return aDate.getTime() - bDate.getTime(); // Changed to ascending to show nearest events first
    });

    console.log('Final filtered events count:', filtered.length);
    setFilteredEvents(filtered);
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

  const formatEventDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const formatEventTime = (dateString: string) => {
    const date = new Date(dateString);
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
        Events
      </Text>
      <View style={{ width: 40 }} />
    </View>
  );

  const renderSearchBar = () => (
    <View style={[styles.searchContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
      <Ionicons name="search-outline" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
      <TextInput
        style={[styles.searchInput, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
        placeholder="Search events..."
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

  const renderEventItem = ({ item, index }: { item: Event, index: number }) => (
    <TouchableOpacity
      style={[styles.eventCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
      onPress={() => router.push(`/events/${item.id}`)}
      activeOpacity={0.7}
    >
      <Image
        source={getImageForEvent(item, index)}
        style={styles.eventImage}
        resizeMode="cover"
      />
      <View style={styles.eventContent}>
        <View style={styles.eventBadge}>
          <Ionicons name="calendar-outline" size={10} color="#FFFFFF" />
          <Text style={styles.badgeText}>EVENT</Text>
        </View>

        <Text style={[styles.eventTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]} numberOfLines={2}>
          {item.title}
        </Text>

        {item.description && (
          <Text style={[styles.eventExcerpt, { color: dark ? COLORS.gray3 : COLORS.gray }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.eventDetails}>
          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={14} color="#7B68EE" />
            <Text style={[styles.detailText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatEventDate(item.date)}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={14} color="#7B68EE" />
            <Text style={[styles.detailText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatEventTime(item.date)}
            </Text>
          </View>

          {item.location && (
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={14} color="#7B68EE" />
              <Text style={[styles.detailText, { color: dark ? COLORS.gray3 : COLORS.gray }]} numberOfLines={1}>
                {item.location}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.eventFooter}>
          <View style={styles.dateContainer}>
            <Ionicons name="time-outline" size={14} color={dark ? COLORS.gray3 : COLORS.gray} />
            <Text style={[styles.dateText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatRelativeTime(item.created_at)}
            </Text>
          </View>

          {user && (
            <View style={styles.rsvpContainer}>
              {isRsvped(item.id) ? (
                <View style={styles.rsvpedBadge}>
                  <Ionicons name="checkmark-circle" size={14} color="#10b981" />
                  <Text style={[styles.rsvpedText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    RSVP'd
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.rsvpButton}
                  onPress={() => handleRsvp(item.id)}
                  disabled={rsvpLoading === item.id}
                >
                  {rsvpLoading === item.id ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <Ionicons name="calendar-outline" size={14} color="#FFFFFF" />
                      <Text style={styles.rsvpButtonText}>RSVP</Text>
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
      <Ionicons name="calendar-outline" size={64} color={dark ? COLORS.gray3 : COLORS.gray} />
      <Text style={[styles.emptyTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        {searchQuery ? 'No Events Found' : 'No Events Available'}
      </Text>
      <Text style={[styles.emptyText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
        {searchQuery ? 'Try adjusting your search' : 'Check back later for upcoming events'}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7B68EE" />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading events...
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
          {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'} found
        </Text>

        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          renderItem={renderEventItem}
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
  eventCard: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  eventImage: {
    width: '100%',
    height: 200,
  },
  eventContent: {
    padding: 16,
  },
  eventBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#7B68EE',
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
  eventTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 24,
  },
  eventExcerpt: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  eventDetails: {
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
  eventFooter: {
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
  rsvpContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rsvpedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  rsvpedText: {
    fontSize: 12,
    fontWeight: '600',
  },
  rsvpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#7B68EE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
  },
  rsvpButtonText: {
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
