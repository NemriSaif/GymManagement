import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SectionList, 
  TouchableOpacity, 
  Image,
  Dimensions,
  RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { router } from 'expo-router';
import Header from '../components/Header';
import { COLORS, icons } from '../constants';
import { useTheme } from '../theme/ThemeProvider';

const { width } = Dimensions.get('window');

interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  iconName: string;
  iconBg: string;
  time?: string;
  isRead?: boolean;
  type?: 'workout' | 'diet' | 'achievement' | 'system' | 'reminder';
}

interface Section {
  title: string;
  data: NotificationItem[];
}

export default function NotificationsScreen() {
  const { colors, dark } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [notifications, setNotifications] = useState<Section[]>([]);

  // TODO: Fetch real notifications from API
  useEffect(() => {
    // fetchNotifications();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: API call to refresh notifications
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prevNotifications => 
      prevNotifications.map(section => ({
        ...section,
        data: section.data.map(item =>
          item.id === notificationId ? { ...item, isRead: true } : item
        )
      }))
    );
  };

  const handleNotificationPress = (notification: NotificationItem) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }

    // Navigate based on notification type
    switch (notification.type) {
      case 'workout':
        router.push('/(tabs)/workout-plans');
        break;
      case 'diet':
        router.push('/(tabs)/diet-plans');
        break;
      case 'achievement':
        router.push('/(tabs)/profile');
        break;
      default:
        break;
    }
  };

  const renderNotificationItem = ({ item }: { item: NotificationItem }) => (
    <TouchableOpacity
      style={[
        styles.notificationItem,
        {
          backgroundColor: item.isRead 
            ? colors.background 
            : (dark ? COLORS.dark2 : COLORS.tertiaryWhite),
          borderLeftColor: item.isRead ? 'transparent' : COLORS.primary,
        }
      ]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.iconContainer}>
        <View style={[styles.iconWrapper, { backgroundColor: item.iconBg }]}>
          <FontAwesome5 
            name={item.iconName} 
            size={18} 
            color={COLORS.white} 
          />
        </View>
      </View>

      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Text style={[
            styles.title,
            { 
              color: dark ? COLORS.white : COLORS.black,
              fontWeight: item.isRead ? '400' : '600'
            }
          ]}>
            {item.title}
          </Text>
          {item.time && (
            <Text style={[styles.time, { color: dark ? COLORS.grayscale400 : COLORS.grayscale700 }]}>
              {item.time}
            </Text>
          )}
        </View>
        
        <Text style={[
          styles.subtitle,
          { color: dark ? COLORS.grayscale400 : COLORS.grayscale700 }
        ]}>
          {item.subtitle}
        </Text>

        {!item.isRead && (
          <View style={[styles.unreadDot, { backgroundColor: COLORS.primary }]} />
        )}
      </View>
    </TouchableOpacity>
  );

  const renderSectionHeader = ({ section }: { section: Section }) => (
    <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
      <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.black }]}>
        {section.title}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]} edges={['top']}>
      <Header title="Notifications" />
      
      <SectionList
        sections={notifications}
        keyExtractor={(item) => item.id}
        renderItem={renderNotificationItem}
        renderSectionHeader={renderSectionHeader}
        contentContainerStyle={[
          styles.container,
          notifications.length === 0 && styles.emptyListContainer
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.primary}
            colors={[COLORS.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={[styles.emptyIconWrapper, { backgroundColor: dark ? COLORS.dark2 : COLORS.tertiaryWhite }]}>
              <FontAwesome5 
                name="bell-slash" 
                size={48} 
                color={dark ? COLORS.grayscale400 : COLORS.grayscale700} 
              />
            </View>
            <Text style={[styles.emptyTitle, { color: dark ? COLORS.white : COLORS.black }]}>
              No Notifications Yet
            </Text>
            <Text style={[styles.emptyText, { color: dark ? COLORS.grayscale400 : COLORS.grayscale700 }]}>
              You'll see notifications about your workouts, diet plans, and achievements here
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  area: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  notificationItem: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginVertical: 4,
    borderRadius: 12,
    borderLeftWidth: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    marginRight: 12,
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentContainer: {
    flex: 1,
    position: 'relative',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    flex: 1,
    marginRight: 8,
  },
  time: {
    fontSize: 12,
    marginTop: 2,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  sectionHeader: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
    paddingHorizontal: 40,
  },
  emptyIconWrapper: {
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
    lineHeight: 20,
    textAlign: 'center',
  },
});
