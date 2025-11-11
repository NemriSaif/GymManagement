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
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, FONTS, icons, images } from '../../constants';
import { workoutService, WorkoutPlan } from '../../services/workout';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function WorkoutDetailsScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const { id } = params;
  
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(1);
  
  const isCoach = user?.role === 'coach';

  useEffect(() => {
    if (id) {
      loadWorkoutPlan();
    }
  }, [id]);

  const loadWorkoutPlan = async () => {
    try {
      setLoading(true);
      console.log('Loading workout plan details for ID:', id);
      
      const response = await workoutService.getPlanDetails(id as string);
      console.log('Workout plan details loaded:', response.data);
      
      if (response.success && response.data) {
        setWorkoutPlan(response.data);
      }
    } catch (error) {
      console.error('Error loading workout plan details:', error);
      Alert.alert('Error', 'Failed to load workout plan details');
    } finally {
      setLoading(false);
    }
  };

  const parseExercises = (exercisesString: any) => {
    try {
      if (Array.isArray(exercisesString)) {
        return exercisesString;
      }
      if (typeof exercisesString === 'string') {
        const exercises = JSON.parse(exercisesString);
        if (Array.isArray(exercises)) {
          return exercises;
        }
        return exercisesString.split(/\n|;|\|/).filter(exercise => exercise.trim()).map(ex => ({ name: ex }));
      }
      return [];
    } catch {
      if (typeof exercisesString === 'string') {
        return exercisesString.split(/\n|;|\|/).filter(exercise => exercise.trim()).map(ex => ({ name: ex }));
      }
      return [];
    }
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
    if (weeks === 1) return '1 week';
    return `${weeks} weeks`;
  };

  const groupExercisesByDay = (exercises: any[]) => {
    const grouped: { [key: number]: any[] } = {};
    exercises.forEach(exercise => {
      const day = exercise.day || 1;
      if (!grouped[day]) {
        grouped[day] = [];
      }
      grouped[day].push(exercise);
    });
    return grouped;
  };

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.iconButton, { backgroundColor: dark ? COLORS.dark3 : 'rgba(255,255,255,0.9)' }]}
        >
          <Ionicons name="arrow-back" size={24} color={dark ? COLORS.white : COLORS.greyscale900} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Workout Details
        </Text>
        <View style={{ width: 40 }} />
      </View>
    );
  };

  const renderHeroSection = () => {
    if (!workoutPlan) return null;

    const [gradientStart, gradientEnd] = getLevelGradient(workoutPlan.level);

    return (
      <LinearGradient
        colors={[gradientStart, gradientEnd]}
        style={styles.heroSection}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.heroContent}>
          <View style={styles.levelBadge}>
            <Text style={styles.levelText}>{workoutPlan.level?.toUpperCase()}</Text>
          </View>
          
          <Text style={styles.planTitle}>{workoutPlan.title}</Text>
          <Text style={styles.planDescription}>{workoutPlan.description}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.white} />
              <Text style={styles.statValue}>{formatDuration(workoutPlan.duration_weeks)}</Text>
              <Text style={styles.statLabel}>Duration</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name={getCategoryIcon(workoutPlan.category) as any} size={20} color={COLORS.white} />
              <Text style={styles.statValue}>{workoutPlan.category}</Text>
              <Text style={styles.statLabel}>Category</Text>
            </View>

            <View style={styles.statBox}>
              <Ionicons name="barbell-outline" size={20} color={COLORS.white} />
              <Text style={styles.statValue}>{parseExercises(workoutPlan.exercises).length}</Text>
              <Text style={styles.statLabel}>Exercises</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    );
  };

  const renderDaySelector = () => {
    const exercises = parseExercises(workoutPlan?.exercises);
    const exercisesByDay = groupExercisesByDay(exercises);
    const days = Object.keys(exercisesByDay).map(Number).sort();

    if (days.length === 0) return null;

    return (
      <View style={styles.daySelectorContainer}>
        <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Training Days
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daySelector}>
          {days.map(day => {
            const isSelected = selectedDay === day;
            const exerciseCount = exercisesByDay[day]?.length || 0;
            
            return (
              <TouchableOpacity
                key={day}
                style={[
                  styles.dayChip,
                  {
                    backgroundColor: isSelected
                      ? COLORS.primary
                      : dark ? COLORS.dark3 : COLORS.white,
                    borderWidth: isSelected ? 0 : 1,
                    borderColor: dark ? COLORS.dark2 : '#E0E0E0'
                  }
                ]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[
                  styles.dayChipLabel,
                  { color: isSelected ? COLORS.white : dark ? COLORS.gray3 : COLORS.gray }
                ]}>
                  Day {day}
                </Text>
                <View style={[
                  styles.exerciseCountBadge,
                  { backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : COLORS.primary + '20' }
                ]}>
                  <Text style={[
                    styles.exerciseCountText,
                    { color: isSelected ? COLORS.white : COLORS.primary }
                  ]}>
                    {exerciseCount}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  };

  const renderExercises = () => {
    if (!workoutPlan) return null;

    const exercises = parseExercises(workoutPlan.exercises);
    const exercisesByDay = groupExercisesByDay(exercises);
    const dayExercises = exercisesByDay[selectedDay] || [];

    if (dayExercises.length === 0) {
      return (
        <View style={styles.emptyExercises}>
          <Ionicons name="fitness-outline" size={48} color={dark ? COLORS.gray3 : COLORS.gray} />
          <Text style={[styles.emptyText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            No exercises for this day
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.exercisesContainer}>
        <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Exercises for Day {selectedDay}
        </Text>
        
        {dayExercises.map((exercise, index) => (
          <View
            key={index}
            style={[
              styles.exerciseCard,
              { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
            ]}
          >
            <View style={styles.exerciseCardHeader}>
              <View style={[styles.exerciseNumber, { backgroundColor: COLORS.primary + '20' }]}>
                <Text style={[styles.exerciseNumberText, { color: COLORS.primary }]}>
                  {index + 1}
                </Text>
              </View>
              <Text style={[styles.exerciseName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {typeof exercise === 'string' ? exercise : exercise.name || 'Exercise'}
              </Text>
            </View>

            {typeof exercise === 'object' && (
              <View style={styles.exerciseStats}>
                {exercise.sets && exercise.reps && (
                  <View style={styles.exerciseStatItem}>
                    <Ionicons name="repeat-outline" size={18} color={COLORS.primary} />
                    <Text style={[styles.exerciseStatText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                      {exercise.sets} × {exercise.reps}
                    </Text>
                  </View>
                )}
                
                {exercise.weight && (
                  <View style={styles.exerciseStatItem}>
                    <Ionicons name="barbell-outline" size={18} color={COLORS.primary} />
                    <Text style={[styles.exerciseStatText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                      {exercise.weight} kg
                    </Text>
                  </View>
                )}
                
                {exercise.rest_time && (
                  <View style={styles.exerciseStatItem}>
                    <Ionicons name="timer-outline" size={18} color={COLORS.primary} />
                    <Text style={[styles.exerciseStatText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                      {exercise.rest_time}s rest
                    </Text>
                  </View>
                )}
              </View>
            )}

            {typeof exercise === 'object' && exercise.instructions && (
              <View style={[styles.instructionsBox, { backgroundColor: dark ? COLORS.dark2 : '#F5F5F5' }]}>
                <Ionicons name="information-circle-outline" size={16} color={COLORS.primary} />
                <Text style={[styles.instructionsText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  {exercise.instructions}
                </Text>
              </View>
            )}
          </View>
        ))}
      </View>
    );
  };

  const renderCoachInfo = () => {
    if (!workoutPlan) return null;
    
    // Show client info for coaches, coach info for clients
    const displayPerson = isCoach ? workoutPlan.client : workoutPlan.coach;
    const displayLabel = isCoach ? 'Your Client' : 'Your Coach';
    
    if (!displayPerson) return null;

    return (
      <View style={[styles.coachCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
        <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          {displayLabel}
        </Text>
        <View style={styles.coachInfo}>
          <View style={[styles.coachAvatar, { backgroundColor: COLORS.primary + '20' }]}>
            <Ionicons name="person" size={28} color={COLORS.primary} />
          </View>
          <View style={styles.coachDetails}>
            <Text style={[styles.coachName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {displayPerson.name}
            </Text>
            <Text style={[styles.coachEmail, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {displayPerson.email}
            </Text>
          </View>
          <TouchableOpacity style={[styles.messageButton, { backgroundColor: COLORS.primary + '20' }]}>
            <Ionicons name="chatbubble-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderActionButton = () => {
    return (
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.startButton, { backgroundColor: COLORS.primary }]}
          onPress={() => {
            Alert.alert('Start Workout', 'Workout tracking feature coming soon!');
          }}
        >
          <Ionicons name="play-circle" size={24} color={COLORS.white} style={{ marginRight: 8 }} />
          <Text style={styles.startButtonText}>Start Workout</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[
            styles.loadingText,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Loading...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!workoutPlan) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <Text style={[
            styles.loadingText,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Workout plan not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {renderHeader()}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderHeroSection()}
        {renderDaySelector()}
        {renderExercises()}
        {renderCoachInfo()}
        {renderActionButton()}
      </ScrollView>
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
    paddingVertical: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...FONTS.h4,
    fontWeight: '600',
  },
  content: {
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
  heroSection: {
    padding: 24,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
    borderRadius: 24,
  },
  heroContent: {
    alignItems: 'center',
  },
  levelBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  levelText: {
    ...FONTS.body4,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  planTitle: {
    ...FONTS.h2,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    marginBottom: 8,
  },
  planDescription: {
    ...FONTS.body3,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    ...FONTS.h4,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 8,
  },
  statLabel: {
    ...FONTS.body4,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 4,
  },
  daySelectorContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    ...FONTS.h4,
    fontWeight: '600',
    marginBottom: 12,
  },
  daySelector: {
    flexDirection: 'row',
  },
  dayChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
  },
  dayChipLabel: {
    ...FONTS.body3,
    fontWeight: '600',
    marginRight: 8,
  },
  exerciseCountBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseCountText: {
    ...FONTS.body4,
    fontWeight: 'bold',
    fontSize: 12,
  },
  exercisesContainer: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  emptyExercises: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    ...FONTS.body3,
    marginTop: 12,
  },
  exerciseCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  exerciseCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseNumber: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  exerciseNumberText: {
    ...FONTS.body3,
    fontWeight: 'bold',
  },
  exerciseName: {
    ...FONTS.h4,
    fontWeight: '600',
    flex: 1,
  },
  exerciseStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  exerciseStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  exerciseStatText: {
    ...FONTS.body3,
    marginLeft: 6,
  },
  instructionsBox: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  instructionsText: {
    ...FONTS.body3,
    flex: 1,
    marginLeft: 8,
    lineHeight: 20,
  },
  coachCard: {
    marginHorizontal: 16,
    marginBottom: 20,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  coachInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coachAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  coachDetails: {
    flex: 1,
  },
  coachName: {
    ...FONTS.h4,
    fontWeight: '600',
    marginBottom: 4,
  },
  coachEmail: {
    ...FONTS.body3,
  },
  messageButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionContainer: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  startButton: {
    flexDirection: 'row',
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startButtonText: {
    ...FONTS.h4,
    fontWeight: '600',
    color: COLORS.white,
  },
});
