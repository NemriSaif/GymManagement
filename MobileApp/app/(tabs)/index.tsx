import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList, ActivityIndicator, ScrollView, Dimensions } from 'react-native';
import React, { useState, useEffect } from 'react';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, icons, images } from '../../constants';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../../contexts/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { newsService, eventService, courseService, NewsItem, Event, Course } from '../../services/content';
import { messageService } from '../../services/messages';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 64;


const Home = () => {
  const { user } = useAuth();
  const { dark, colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    loadAllContent();
    fetchUnreadMessages();
    // TODO: Replace with actual notification API call
    // fetchNotificationsCount();
  }, []);

  // Refresh unread count when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      fetchUnreadMessages();
    }, [])
  );

  const fetchUnreadMessages = async () => {
    try {
      const count = await messageService.getUnreadCount();
      setUnreadMessages(count);
      console.log('Unread messages count:', count);
    } catch (error) {
      console.error('Error fetching unread messages:', error);
    }
  };

  const loadAllContent = async () => {
    try {
      setLoading(true);
      const [newsResult, eventsResult, coursesResult] = await Promise.allSettled([
        newsService.getAllNews(),
        eventService.getAllEvents(),
        courseService.getAllCourses()
      ]);

      if (newsResult.status === 'fulfilled') {
        const newsData = Array.isArray(newsResult.value) ? newsResult.value :
          newsResult.value.success && newsResult.value.data ? 
            (Array.isArray(newsResult.value.data) ? newsResult.value.data : (newsResult.value.data as any)?.courses || []) : [];
        setNews(newsData.slice(0, 10));
      }

      if (eventsResult.status === 'fulfilled') {
        const eventsData = Array.isArray(eventsResult.value) ? eventsResult.value :
          eventsResult.value.success && eventsResult.value.data ? 
            (Array.isArray(eventsResult.value.data) ? eventsResult.value.data : (eventsResult.value.data as any)?.courses || []) : [];
        setEvents(eventsData.slice(0, 10));
      }

      if (coursesResult.status === 'fulfilled') {
        const coursesData = Array.isArray(coursesResult.value) ? coursesResult.value :
          (coursesResult.value as any).courses && Array.isArray((coursesResult.value as any).courses) ? (coursesResult.value as any).courses :
            coursesResult.value.success && coursesResult.value.data ?
              (Array.isArray(coursesResult.value.data) ? coursesResult.value.data :
                (coursesResult.value.data as any).courses && Array.isArray((coursesResult.value.data as any).courses) ?
                  (coursesResult.value.data as any).courses : []) : [];
        setCourses(coursesData.slice(0, 10));
      }
    } catch (error) {
      console.error('Error loading content:', error);
    } finally {
      setLoading(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <TouchableOpacity 
        style={styles.headerLeft}
        onPress={() => router.push('/(tabs)/profile')}
        activeOpacity={0.7}
      >
        <Image
          source={user?.avatar ? { uri: user.avatar } : images.user1}
          style={styles.avatar}
        />
        <View style={styles.greetingContainer}>
          <Text style={[styles.greetingText, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]}>
            {getGreeting()}
          </Text>
          <Text style={[styles.userName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {user?.name || 'User'}
          </Text>
        </View>
      </TouchableOpacity>
      <View style={styles.headerRight}>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => router.push('/messages')}
        >
          <Ionicons 
            name="mail-outline" 
            size={24} 
            color={dark ? COLORS.white : COLORS.greyscale900} 
          />
          {unreadMessages > 0 && (
            <View style={[styles.badge, { backgroundColor: COLORS.error }]}>
              <Text style={styles.badgeText}>
                {unreadMessages > 9 ? '9+' : unreadMessages}
              </Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => router.push('/notifications')}
        >
          <Ionicons 
            name="notifications-outline" 
            size={24} 
            color={dark ? COLORS.white : COLORS.greyscale900} 
          />
          {unreadNotifications > 0 && (
            <View style={[styles.badge, { backgroundColor: COLORS.error }]}>
              <Text style={styles.badgeText}>
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderNewsCard = ({ item }: { item: NewsItem }) => (
    <TouchableOpacity
      style={[styles.modernCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
      onPress={() => router.push(`/news/${item.id}`)}
    >
      {item.banner_url ? (
        <Image source={{ uri: item.banner_url }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { backgroundColor: '#F5F7FA' }]}>
          <View style={styles.placeholderContent}>
            <View style={[styles.iconCircle, { backgroundColor: '#4A90E2' }]}>
              <Text style={styles.iconText}>📰</Text>
            </View>
          </View>
        </View>
      )}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: '#4A90E2' }]}>
            <Text style={styles.categoryText}>NEWS</Text>
          </View>
          <Text style={[styles.dateText, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]}>
            {new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Text>
        </View>
        <Text style={[styles.cardTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.cardDescription, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]} numberOfLines={2}>
          {item.content}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEventCard = ({ item }: { item: Event }) => (
    <TouchableOpacity
      style={[styles.modernCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
      onPress={() => router.push(`/events/${item.id}`)}
    >
      {item.banner_url ? (
        <Image source={{ uri: item.banner_url }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { backgroundColor: '#F5F7FA' }]}>
          <View style={styles.placeholderContent}>
            <View style={[styles.iconCircle, { backgroundColor: '#7B68EE' }]}>
              <Text style={styles.iconText}>📅</Text>
            </View>
          </View>
        </View>
      )}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: '#7B68EE' }]}>
            <Text style={styles.categoryText}>EVENT</Text>
          </View>
          <Text style={[styles.dateText, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]}>
            {new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Text>
        </View>
        <Text style={[styles.cardTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={[styles.cardDescription, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>�</Text>
            <Text style={[styles.metaText, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderCourseCard = ({ item }: { item: Course }) => (
    <TouchableOpacity
      style={[styles.modernCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
      onPress={() => router.push(`/courses/${item.id}`)}
    >
      {item.banner_url ? (
        <Image source={{ uri: item.banner_url }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, { backgroundColor: '#F5F7FA' }]}>
          <View style={styles.placeholderContent}>
            <View style={[styles.iconCircle, { backgroundColor: '#FF6B6B' }]}>
              <Text style={styles.iconText}>💪</Text>
            </View>
          </View>
        </View>
      )}
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <View style={[styles.categoryBadge, { backgroundColor: '#FF6B6B' }]}>
            <Text style={styles.categoryText}>COURSE</Text>
          </View>
          <Text style={[styles.dateText, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]}>
            {new Date(item.start_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}
          </Text>
        </View>
        <Text style={[styles.cardTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Text style={styles.metaIcon}>👥</Text>
            <Text style={[styles.metaText, { color: dark ? COLORS.greyscale500 : COLORS.greyscale600 }]}>
              {item.capacity} spots
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  const renderSection = (title: string, data: any[], renderItem: any, emptyText: string, route: string) => {
    if (data.length === 0) return null;

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {title}
          </Text>
          <TouchableOpacity onPress={() => router.push(route)}>
            <Text style={[styles.seeAllText, { color: COLORS.primary }]}>See All</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + 80 }]}
      >
        {renderHeader()}
        {renderSection('Latest News', news, renderNewsCard, 'No news available', '/news')}
        {renderSection('Upcoming Events', events, renderEventCard, 'No events available', '/events')}
        {renderSection('Available Courses', courses, renderCourseCard, 'No courses available', '/courses')}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '500',
  },
  
  // Header Styles
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  greetingContainer: {
    marginLeft: 12,
    flex: 1,
  },
  greetingText: {
    fontSize: 13,
    fontWeight: '500',
    marginBottom: 2,
  },
  userName: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerIcon: {
    width: 22,
    height: 22,
  },
  
  // Section Styles
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContainer: {
    paddingLeft: 20,
    paddingRight: 20,
  },
  
  // Modern Card Styles
  modernCard: {
    width: CARD_WIDTH,
    borderRadius: 16,
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  cardImage: {
    width: '100%',
    height: 180,
  },
  placeholderContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 32,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
    lineHeight: 23,
  },
  cardDescription: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  metaIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  metaText: {
    fontSize: 13,
    fontWeight: '500',
  },
  
  // Badge styles for notifications and messages
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
});

export default Home;