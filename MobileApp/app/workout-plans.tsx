import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS, FONTS, icons } from '../constants';
import { workoutService, WorkoutPlan } from '../services/workout';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function WorkoutPlansScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [workoutPlans, setWorkoutPlans] = useState<WorkoutPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isCoach = user?.role === 'coach';

  useEffect(() => {
    loadWorkoutPlans();
  }, []);

  const loadWorkoutPlans = async () => {
    try {
      setLoading(true);
      console.log('Loading workout plans for user:', user?.id, 'role:', user?.role);

      // Use different endpoints based on user role
      const response = isCoach 
        ? await workoutService.getMyPlans()  // Coach views their created plans
        : await workoutService.getAssignedPlans();  // Client views assigned plans
      
      console.log('Workout plans response:', response);

      if (response.success && response.data && Array.isArray(response.data)) {
        console.log('Workout plans loaded:', response.data.length);
        setWorkoutPlans(response.data);
      } else {
        console.log('No workout plans found or invalid response format');
        setWorkoutPlans([]);
      }
    } catch (error) {
      console.error('Error loading workout plans:', error);
      setWorkoutPlans([]);
      Alert.alert('Error', 'Failed to load workout plans. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWorkoutPlans();
    setRefreshing(false);
  };

  const getLevelColor = (level: string) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return '#4CAF50';
      case 'intermediate':
        return '#FF9800';
      case 'advanced':
        return '#F44336';
      default:
        return COLORS.primary;
    }
  };

  const getLevelGradient = (level: string): [string, string] => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return ['#4CAF50', '#81C784'];
      case 'intermediate':
        return ['#FF9800', '#FFB74D'];
      case 'advanced':
        return ['#F44336', '#E57373'];
      default:
        return [COLORS.primary, COLORS.primary];
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case 'strength':
        return 'barbell-outline';
      case 'cardio':
        return 'heart-outline';
      case 'flexibility':
        return 'body-outline';
      case 'full_body':
        return 'fitness-outline';
      case 'upper_body':
        return 'man-outline';
      case 'lower_body':
        return 'walk-outline';
      default:
        return 'fitness-outline';
    }
  };

  const formatDuration = (weeks: number) => {
    if (!weeks || weeks < 1) return 'Duration not set';
    if (weeks === 1) return '1 week';
    return `${weeks} weeks`;
  };

  const renderWorkoutPlan = ({ item }: { item: WorkoutPlan }) => {
    if (!item) return null;

    const [gradientStart, gradientEnd] = getLevelGradient(item.level);
    const exerciseCount = Array.isArray(item.exercises) 
      ? item.exercises.length 
      : (typeof item.exercises === 'string' ? JSON.parse(item.exercises || '[]').length : 0);

    return (
      <TouchableOpacity
        style={[
          styles.planCard,
          { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
        ]}
        onPress={() => {
          console.log('Navigating to workout details:', item.id);
          router.push({
            pathname: '/workout-details/[id]',
            params: { id: item.id }
          });
        }}
        activeOpacity={0.7}
      >
        {/* Gradient Header */}
        <LinearGradient
          colors={[gradientStart, gradientEnd]}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.cardHeader}>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>
                {item.level ? item.level.toUpperCase() : 'N/A'}
              </Text>
            </View>
            <Ionicons name={getCategoryIcon(item.category) as any} size={24} color={COLORS.white} />
          </View>
          
          <Text style={styles.cardTitle} numberOfLines={1}>
            {item.title || 'Untitled Plan'}
          </Text>
        </LinearGradient>

        {/* Content Section */}
        <View style={styles.cardContent}>
          <Text 
            style={[styles.cardDescription, { color: dark ? COLORS.gray3 : COLORS.gray }]} 
            numberOfLines={2}
          >
            {item.description || 'No description available'}
          </Text>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: COLORS.primary + '15' }]}>
                <Ionicons name="calendar-outline" size={16} color={COLORS.primary} />
              </View>
              <Text style={[styles.statLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                {formatDuration(item.duration_weeks)}
              </Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: COLORS.primary + '15' }]}>
                <Ionicons name="barbell-outline" size={16} color={COLORS.primary} />
              </View>
              <Text style={[styles.statLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                {exerciseCount} exercises
              </Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIconContainer, { backgroundColor: COLORS.primary + '15' }]}>
                <Ionicons name="pulse-outline" size={16} color={COLORS.primary} />
              </View>
              <Text style={[styles.statLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                {item.category || 'General'}
              </Text>
            </View>
          </View>

          {/* Person Info */}
          {((isCoach && item.client) || (!isCoach && item.coach)) && (
            <View style={[styles.personRow, { borderTopColor: dark ? COLORS.dark2 : '#F0F0F0' }]}>
              <View style={[styles.personAvatar, { backgroundColor: COLORS.primary + '20' }]}>
                <Ionicons name="person" size={16} color={COLORS.primary} />
              </View>
              <Text style={[styles.personName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {isCoach 
                  ? `Client: ${item.client?.name || 'Unknown'}`
                  : `Coach: ${item.coach?.name || 'Unknown'}`
                }
              </Text>
              <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={[
            styles.headerTitle,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            {isCoach ? 'My Workout Plans' : 'Assigned Workout Plans'}
          </Text>
          {isCoach && (
            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: COLORS.primary }]}
              onPress={() => router.push('/create-workout')}
            >
              <Text style={styles.createButtonText}>Create</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={[
          styles.headerSubtitle,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          {isCoach 
            ? 'Workout plans you\'ve created for your clients' 
            : 'Personalized plans assigned by your coach'}
        </Text>
      </View>
    );
  };

  const renderEmpty = () => {
    return (
      <View style={styles.emptyContainer}>
        <Image
          source={icons.user}
          style={styles.emptyIcon}
        />
        <Text style={[
          styles.emptyTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          {isCoach ? 'No Workout Plans Created' : 'No Workout Plans Yet'}
        </Text>
        <Text style={[
          styles.emptySubtitle,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          {isCoach 
            ? 'You haven\'t created any workout plans yet. Tap the Create button to get started!' 
            : 'Your coach hasn\'t assigned any workout plans yet. Check back later or contact your coach!'}
        </Text>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[
            styles.loadingText,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Loading your workout plans...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <FlatList
        data={workoutPlans}
        keyExtractor={(item) => item?.id?.toString() || Math.random().toString()}
        renderItem={renderWorkoutPlan}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.contentContainer,
          workoutPlans.length === 0 && styles.emptyContentContainer
        ]}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...FONTS.body3,
    marginTop: 16,
  },
  contentContainer: {
    padding: 16,
  },
  emptyContentContainer: {
    flex: 1,
  },
  header: {
    marginBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    ...FONTS.h2,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    ...FONTS.body3,
    lineHeight: 22,
    marginTop: 4,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 24,
  },
  createButtonText: {
    ...FONTS.body3,
    color: COLORS.white,
    fontWeight: '600',
  },
  planCard: {
    borderRadius: 20,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  cardGradient: {
    padding: 20,
    paddingBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  levelBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  levelText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 11,
  },
  cardTitle: {
    ...FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  cardContent: {
    padding: 20,
    paddingTop: 16,
  },
  cardDescription: {
    ...FONTS.body3,
    lineHeight: 22,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  statLabel: {
    ...FONTS.body4,
    fontSize: 12,
    flex: 1,
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
  },
  personAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  personName: {
    ...FONTS.body3,
    fontWeight: '600',
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    opacity: 0.5,
    marginBottom: 24,
  },
  emptyTitle: {
    ...FONTS.h3,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
  },
  emptySubtitle: {
    ...FONTS.body3,
    textAlign: 'center',
    lineHeight: 24,
  },
});
