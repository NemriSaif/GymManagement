import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { messageService } from '../../services/messages';

const { width } = Dimensions.get('window');

export default function DiscoverScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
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

  // Different categories based on user role
  const clientCategories = [
    {
      id: '1',
      title: 'Training',
      items: [
        { 
          title: 'Workout Plans', 
          description: 'Your personalized routines',
          icon: 'barbell-outline', 
          route: '/workout-plans', 
          color: '#6366f1' 
        },
      ]
    },
    {
      id: '2',
      title: 'Nutrition',
      items: [
        { 
          title: 'Diet Plans', 
          description: 'Customized meal plans',
          icon: 'restaurant-outline', 
          route: '/diet-plans', 
          color: '#10b981' 
        },
      ]
    },
    {
      id: '3',
      title: 'Community',
      items: [
        { 
          title: 'Messages', 
          description: 'Chat with your coach',
          icon: 'mail-outline', 
          route: '/(tabs)/messages', 
          color: '#ec4899' 
        },
        { 
          title: 'Events', 
          description: 'Upcoming gym events',
          icon: 'calendar-outline', 
          route: '/events', 
          color: '#f59e0b' 
        },
      ]
    },
    {
      id: '4',
      title: 'Learning',
      items: [
        { 
          title: 'Courses', 
          description: 'Available training courses',
          icon: 'school-outline', 
          route: '/courses', 
          color: '#8b5cf6' 
        },
        { 
          title: 'News', 
          description: 'Latest fitness updates',
          icon: 'newspaper-outline', 
          route: '/news', 
          color: '#3b82f6' 
        },
      ]
    },
  ];

  const coachCategories = [
    {
      id: '1',
      title: 'Client Management',
      items: [
        { 
          title: 'My Clients', 
          description: 'View and manage clients',
          icon: 'people-outline', 
          route: '/(tabs)/messages', 
          color: '#6366f1' 
        },
        { 
          title: 'Workout Plans', 
          description: 'Create workout plans',
          icon: 'barbell-outline', 
          route: '/workout-plans', 
          color: '#10b981' 
        },
        { 
          title: 'Diet Plans', 
          description: 'Create diet plans',
          icon: 'restaurant-outline', 
          route: '/diet-plans', 
          color: '#10b981' 
        },
      ]
    },
    {
      id: '2',
      title: 'Resources',
      items: [
        { 
          title: 'Courses', 
          description: 'Training course materials',
          icon: 'school-outline', 
          route: '/courses', 
          color: '#8b5cf6' 
        },
        { 
          title: 'News', 
          description: 'Industry updates',
          icon: 'newspaper-outline', 
          route: '/news', 
          color: '#3b82f6' 
        },
      ]
    },
  ];

  const categories = user?.role === 'coach' ? coachCategories : clientCategories;

  const renderHeader = () => (
    <View style={[styles.headerBar, { backgroundColor: dark ? COLORS.dark1 : COLORS.white }]}>
      <View style={styles.headerContent}>
        <View>
          <Text style={[styles.headerGreeting, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Welcome back,
          </Text>
          <Text style={[styles.headerName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {user?.name || 'User'}
          </Text>
        </View>
        <TouchableOpacity 
          style={styles.notificationButton}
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

  const renderQuickActions = () => {
    // Different quick actions based on user role
    const clientActions = [
      { 
        icon: 'calendar-outline', 
        label: 'Book Class', 
        route: '/bookings', 
        color: '#6366f1',
        bgColor: '#ede9fe'
      },
      { 
        icon: 'barbell-outline', 
        label: 'Workouts', 
        route: '/workout-plans', 
        color: '#3b82f6',
        bgColor: '#dbeafe'
      },
      { 
        icon: 'restaurant-outline', 
        label: 'Diet Plans', 
        route: '/diet-plans', 
        color: '#10b981',
        bgColor: '#d1fae5'
      },
      { 
        icon: 'mail-outline', 
        label: 'Messages', 
        route: '/(tabs)/messages', 
        color: '#ec4899',
        bgColor: '#fce7f3'
      },
    ];

    const coachActions = [
      { 
        icon: 'people-outline', 
        label: 'My Clients', 
        route: '/(tabs)/messages', 
        color: '#6366f1',
        bgColor: '#ede9fe'
      },
      { 
        icon: 'barbell-outline', 
        label: 'Workouts', 
        route: '/workout-plans', 
        color: '#3b82f6',
        bgColor: '#dbeafe'
      },
      { 
        icon: 'restaurant-outline', 
        label: 'Diet Plans', 
        route: '/diet-plans', 
        color: '#10b981',
        bgColor: '#d1fae5'
      },
      { 
        icon: 'school-outline', 
        label: 'Courses', 
        route: '/courses', 
        color: '#8b5cf6',
        bgColor: '#ede9fe'
      },
    ];

    const actions = user?.role === 'coach' ? coachActions : clientActions;

    return (
      <View style={[styles.quickActionsCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
        <View style={styles.quickActionsHeader}>
          <Text style={[styles.cardTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Quick Actions
          </Text>
        </View>
        
        <View style={styles.quickActionsGrid}>
          {actions.map((action, index) => {
            // Check if this is a Messages action to show unread badge
            const isMessages = action.label === 'Messages' || action.label === 'My Clients';
            const showBadge = isMessages && unreadMessages > 0;
            
            return (
              <TouchableOpacity 
                key={index}
                style={[
                  styles.quickActionItem,
                  { 
                    backgroundColor: dark ? COLORS.dark3 : '#fafafa',
                    borderColor: dark ? '#2d3748' : '#e5e7eb'
                  }
                ]}
                onPress={() => router.push(action.route as any)}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.bgColor }]}>
                  <Ionicons name={action.icon as any} size={22} color={action.color} />
                  {showBadge && (
                    <View style={[styles.quickActionBadge, { backgroundColor: COLORS.error }]}>
                      <Text style={styles.quickActionBadgeText}>
                        {unreadMessages > 9 ? '9+' : unreadMessages}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.quickActionLabel, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                  {action.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderCategorySection = (category: typeof categories[0]) => (
    <View key={category.id} style={styles.categorySection}>
      <Text style={[styles.categoryTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        {category.title}
      </Text>
      
      <View style={styles.categoryItems}>
        {category.items.map((item, index) => {
          // Check if this is a Messages item to show unread badge
          const isMessages = item.title === 'Messages' || item.title === 'My Clients';
          const showBadge = isMessages && unreadMessages > 0;
          
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.featureCard,
                { 
                  backgroundColor: dark ? COLORS.dark2 : COLORS.white,
                }
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <View style={[styles.featureIconContainer, { backgroundColor: `${item.color}15` }]}>
                <Ionicons name={item.icon as any} size={24} color={item.color} />
                {showBadge && (
                  <View style={[styles.itemBadge, { backgroundColor: COLORS.error }]}>
                    <Text style={styles.itemBadgeText}>
                      {unreadMessages > 9 ? '9+' : unreadMessages}
                    </Text>
                  </View>
                )}
              </View>
              
              <View style={styles.featureContent}>
                <View style={styles.featureTitleRow}>
                  <Text style={[styles.featureTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {item.title}
                  </Text>
                  {showBadge && (
                    <View style={[styles.dotIndicator, { backgroundColor: COLORS.error }]} />
                  )}
                </View>
                <Text style={[styles.featureDescription, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  {item.description}
                </Text>
              </View>

              <Ionicons 
                name="chevron-forward" 
                size={20} 
                color={dark ? COLORS.gray3 : COLORS.gray} 
              />
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {renderHeader()}
      
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderQuickActions()}
        {categories.map(renderCategorySection)}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  headerBar: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerGreeting: {
    fontSize: 14,
    marginBottom: 4,
  },
  headerName: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  notificationButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickActionsCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  quickActionsHeader: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionItem: {
    width: '48%',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  categorySection: {
    marginHorizontal: 16,
    marginBottom: 24,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    letterSpacing: -0.2,
  },
  categoryItems: {
    gap: 12,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  featureIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 13,
  },
  // Badge styles for notification bell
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
  // Badge styles for category items and quick actions
  itemBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  itemBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  quickActionBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: '#fff',
  },
  quickActionBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  // Dot indicator next to title
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 6,
  },
  featureTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
