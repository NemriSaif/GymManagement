import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS, FONTS } from '../constants';
import { workoutService } from '../services/workout';
import { userService } from '../services/user';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Exercise {
  name: string;
  sets: string;
  reps: string;
  weight: string;
  rest_time: string;
  instructions: string;
  day: number;
}

interface Client {
  id: string;
  name: string;
  email: string;
}

export default function CreateWorkoutScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [currentStep, setCurrentStep] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'beginner',
    category: 'strength',
    duration_weeks: '',
    days_per_week: '3',
    client_id: ''
  });

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentDay, setCurrentDay] = useState(1);
  
  // Exercise form state
  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    sets: '',
    reps: '',
    weight: '',
    rest_time: '60',
    instructions: ''
  });

  const levels = [
    { value: 'beginner', label: 'Beginner', icon: 'leaf-outline', color: '#4CAF50' },
    { value: 'intermediate', label: 'Intermediate', icon: 'fitness-outline', color: '#FF9800' },
    { value: 'advanced', label: 'Advanced', icon: 'flame-outline', color: '#F44336' }
  ];

  const categories = [
    { value: 'strength', label: 'Strength', icon: 'barbell-outline' },
    { value: 'cardio', label: 'Cardio', icon: 'heart-outline' },
    { value: 'flexibility', label: 'Flexibility', icon: 'body-outline' },
    { value: 'full_body', label: 'Full Body', icon: 'fitness-outline' },
    { value: 'upper_body', label: 'Upper Body', icon: 'man-outline' },
    { value: 'lower_body', label: 'Lower Body', icon: 'walk-outline' }
  ];

  useEffect(() => {
    if (user?.role === 'coach') {
      loadClients();
    }
  }, [user]);

  const loadClients = async () => {
    try {
      const response = await userService.getClients();
      if (response.success && response.data) {
        setClients(response.data);
      }
    } catch (error) {
      console.error('Error loading clients:', error);
    }
  };

  const addExercise = () => {
    if (!exerciseForm.name.trim() || !exerciseForm.sets || !exerciseForm.reps) {
      Alert.alert('Missing Info', 'Please fill in exercise name, sets, and reps');
      return;
    }

    const newExercise: Exercise = {
      ...exerciseForm,
      day: currentDay
    };

    setExercises([...exercises, newExercise]);
    setExerciseForm({
      name: '',
      sets: '',
      reps: '',
      weight: '',
      rest_time: '60',
      instructions: ''
    });
    Alert.alert('Success', 'Exercise added!');
  };

  const removeExercise = (index: number) => {
    Alert.alert('Remove Exercise', 'Are you sure you want to remove this exercise?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => setExercises(exercises.filter((_, i) => i !== index))
      }
    ]);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.duration_weeks) {
      Alert.alert('Missing Info', 'Please fill in all required fields');
      return;
    }

    if (exercises.length === 0) {
      Alert.alert('No Exercises', 'Please add at least one exercise');
      return;
    }

    if (user?.role === 'coach' && !formData.client_id) {
      Alert.alert('Select Client', 'Please select a client for this workout plan');
      return;
    }

    try {
      setLoading(true);

      const workoutData = {
        ...formData,
        exercises,
        duration_weeks: parseInt(formData.duration_weeks),
        days_per_week: parseInt(formData.days_per_week),
        coach_id: user?.id,
        created_by: user?.name || 'Coach'
      };

      const response = await workoutService.createPlan(workoutData);

      if (response.success) {
        Alert.alert('Success!', 'Workout plan created successfully', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        Alert.alert('Error', 'Failed to create workout plan');
      }
    } catch (error) {
      console.error('Error creating workout:', error);
      Alert.alert('Error', 'Failed to create workout plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <TouchableOpacity
        style={[styles.iconButton, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}
        onPress={() => router.back()}
      >
        <Ionicons name="close" size={24} color={dark ? COLORS.white : COLORS.greyscale900} />
      </TouchableOpacity>
      <View style={styles.headerCenter}>
        <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Create Workout Plan
        </Text>
        <Text style={[styles.headerSubtitle, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Step {currentStep} of 3
        </Text>
      </View>
      <View style={{ width: 40 }} />
    </View>
  );

  const renderProgressBar = () => (
    <View style={styles.progressContainer}>
      {[1, 2, 3].map(step => (
        <View
          key={step}
          style={[
            styles.progressBar,
            {
              backgroundColor: step <= currentStep ? COLORS.primary : dark ? COLORS.dark3 : '#E0E0E0'
            }
          ]}
        />
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={[styles.stepTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        Basic Information
      </Text>

      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Plan Title *
        </Text>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: dark ? COLORS.dark3 : COLORS.white,
              color: dark ? COLORS.white : COLORS.greyscale900
            }
          ]}
          placeholder="e.g., Beginner Strength Training"
          placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
          value={formData.title}
          onChangeText={(text) => setFormData(prev => ({ ...prev, title: text }))}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Description *
        </Text>
        <TextInput
          style={[
            styles.textArea,
            {
              backgroundColor: dark ? COLORS.dark3 : COLORS.white,
              color: dark ? COLORS.white : COLORS.greyscale900
            }
          ]}
          placeholder="Describe the workout plan..."
          placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
          multiline
          numberOfLines={4}
          value={formData.description}
          onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Select Level *
        </Text>
        <View style={styles.levelGrid}>
          {levels.map(level => (
            <TouchableOpacity
              key={level.value}
              style={[
                styles.levelCard,
                {
                  backgroundColor: formData.level === level.value ? level.color + '20' : dark ? COLORS.dark3 : COLORS.white,
                  borderWidth: formData.level === level.value ? 2 : 1,
                  borderColor: formData.level === level.value ? level.color : dark ? COLORS.dark2 : '#E0E0E0'
                }
              ]}
              onPress={() => setFormData(prev => ({ ...prev, level: level.value }))}
            >
              <Ionicons name={level.icon as any} size={32} color={formData.level === level.value ? level.color : dark ? COLORS.gray3 : COLORS.gray} />
              <Text style={[
                styles.levelLabel,
                {
                  color: formData.level === level.value ? level.color : dark ? COLORS.white : COLORS.greyscale900
                }
              ]}>
                {level.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Select Category *
        </Text>
        <View style={styles.categoryGrid}>
          {categories.map(category => (
            <TouchableOpacity
              key={category.value}
              style={[
                styles.categoryChip,
                {
                  backgroundColor: formData.category === category.value ? COLORS.primary : dark ? COLORS.dark3 : COLORS.white,
                  borderWidth: 1,
                  borderColor: formData.category === category.value ? COLORS.primary : dark ? COLORS.dark2 : '#E0E0E0'
                }
              ]}
              onPress={() => setFormData(prev => ({ ...prev, category: category.value }))}
            >
              <Ionicons
                name={category.icon as any}
                size={20}
                color={formData.category === category.value ? COLORS.white : dark ? COLORS.gray3 : COLORS.gray}
              />
              <Text style={[
                styles.categoryLabel,
                { color: formData.category === category.value ? COLORS.white : dark ? COLORS.white : COLORS.greyscale900 }
              ]}>
                {category.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.rowInputs}>
        <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
          <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Duration (weeks) *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: dark ? COLORS.dark3 : COLORS.white,
                color: dark ? COLORS.white : COLORS.greyscale900
              }
            ]}
            placeholder="8"
            placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
            keyboardType="numeric"
            value={formData.duration_weeks}
            onChangeText={(text) => setFormData(prev => ({ ...prev, duration_weeks: text }))}
          />
        </View>

        <View style={[styles.inputContainer, { flex: 1, marginLeft: 8 }]}>
          <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Days per week *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: dark ? COLORS.dark3 : COLORS.white,
                color: dark ? COLORS.white : COLORS.greyscale900
              }
            ]}
            placeholder="3"
            placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
            keyboardType="numeric"
            value={formData.days_per_week}
            onChangeText={(text) => setFormData(prev => ({ ...prev, days_per_week: text }))}
          />
        </View>
      </View>

      {user?.role === 'coach' && (
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Assign to Client *
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.clientSelector}>
            {clients.map(client => (
              <TouchableOpacity
                key={client.id}
                style={[
                  styles.clientChip,
                  {
                    backgroundColor: formData.client_id === client.id ? COLORS.primary : dark ? COLORS.dark3 : COLORS.white,
                    borderWidth: 1,
                    borderColor: formData.client_id === client.id ? COLORS.primary : dark ? COLORS.dark2 : '#E0E0E0'
                  }
                ]}
                onPress={() => setFormData(prev => ({ ...prev, client_id: client.id }))}
              >
                <Ionicons
                  name="person"
                  size={18}
                  color={formData.client_id === client.id ? COLORS.white : dark ? COLORS.gray3 : COLORS.gray}
                />
                <Text style={[
                  styles.clientName,
                  { color: formData.client_id === client.id ? COLORS.white : dark ? COLORS.white : COLORS.greyscale900 }
                ]}>
                  {client.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );

  const renderStep2 = () => {
    const exercisesByDay = exercises.reduce((acc, ex) => {
      acc[ex.day] = (acc[ex.day] || 0) + 1;
      return acc;
    }, {} as {[key: number]: number});

    return (
      <View style={styles.stepContainer}>
        <Text style={[styles.stepTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Add Exercises
        </Text>

        {/* Day Selector */}
        <View style={styles.inputContainer}>
          <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Training Day
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daySelector}>
            {Array.from({ length: parseInt(formData.days_per_week) || 3 }, (_, i) => i + 1).map(day => (
              <TouchableOpacity
                key={day}
                style={[
                  styles.dayChip,
                  {
                    backgroundColor: currentDay === day ? COLORS.primary : dark ? COLORS.dark3 : COLORS.white,
                    borderWidth: 1,
                    borderColor: currentDay === day ? COLORS.primary : dark ? COLORS.dark2 : '#E0E0E0'
                  }
                ]}
                onPress={() => setCurrentDay(day)}
              >
                <Text style={[
                  styles.dayLabel,
                  { color: currentDay === day ? COLORS.white : dark ? COLORS.white : COLORS.greyscale900 }
                ]}>
                  Day {day}
                </Text>
                {exercisesByDay[day] > 0 && (
                  <View style={[
                    styles.exerciseBadge,
                    { backgroundColor: currentDay === day ? 'rgba(255,255,255,0.3)' : COLORS.primary }
                  ]}>
                    <Text style={[styles.exerciseBadgeText, { color: COLORS.white }]}>
                      {exercisesByDay[day]}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Exercise Form */}
        <View style={[styles.exerciseFormCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Exercise Name *
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                  color: dark ? COLORS.white : COLORS.greyscale900
                }
              ]}
              placeholder="e.g., Push-ups"
              placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              value={exerciseForm.name}
              onChangeText={(text) => setExerciseForm(prev => ({ ...prev, name: text }))}
            />
          </View>

          <View style={styles.rowInputs}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: 4 }]}>
              <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Sets *</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                    color: dark ? COLORS.white : COLORS.greyscale900
                  }
                ]}
                placeholder="3"
                placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                keyboardType="numeric"
                value={exerciseForm.sets}
                onChangeText={(text) => setExerciseForm(prev => ({ ...prev, sets: text }))}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1, marginHorizontal: 4 }]}>
              <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Reps *</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                    color: dark ? COLORS.white : COLORS.greyscale900
                  }
                ]}
                placeholder="12"
                placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                keyboardType="numeric"
                value={exerciseForm.reps}
                onChangeText={(text) => setExerciseForm(prev => ({ ...prev, reps: text }))}
              />
            </View>

            <View style={[styles.inputContainer, { flex: 1, marginLeft: 4 }]}>
              <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>Rest (s)</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                    color: dark ? COLORS.white : COLORS.greyscale900
                  }
                ]}
                placeholder="60"
                placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                keyboardType="numeric"
                value={exerciseForm.rest_time}
                onChangeText={(text) => setExerciseForm(prev => ({ ...prev, rest_time: text }))}
              />
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Weight (kg) - Optional
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                  color: dark ? COLORS.white : COLORS.greyscale900
                }
              ]}
              placeholder="20"
              placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              keyboardType="numeric"
              value={exerciseForm.weight}
              onChangeText={(text) => setExerciseForm(prev => ({ ...prev, weight: text }))}
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={[styles.label, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Instructions - Optional
            </Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                  color: dark ? COLORS.white : COLORS.greyscale900
                }
              ]}
              placeholder="How to perform this exercise..."
              placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              multiline
              numberOfLines={3}
              value={exerciseForm.instructions}
              onChangeText={(text) => setExerciseForm(prev => ({ ...prev, instructions: text }))}
            />
          </View>

          <TouchableOpacity
            style={[styles.addExerciseButton, { backgroundColor: COLORS.primary }]}
            onPress={addExercise}
          >
            <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
            <Text style={styles.addExerciseButtonText}>Add Exercise</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderStep3 = () => {
    const exercisesByDay = exercises.reduce((acc, ex) => {
      if (!acc[ex.day]) acc[ex.day] = [];
      acc[ex.day].push(ex);
      return acc;
    }, {} as {[key: number]: Exercise[]});

    return (
      <View style={styles.stepContainer}>
        <Text style={[styles.stepTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Review & Confirm
        </Text>

        <View style={[styles.summaryCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
          <Text style={[styles.summaryTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {formData.title}
          </Text>
          <Text style={[styles.summaryDescription, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            {formData.description}
          </Text>
          
          <View style={styles.summaryStats}>
            <View style={styles.summaryStatItem}>
              <Ionicons name="trophy-outline" size={20} color={COLORS.primary} />
              <Text style={[styles.summaryStatText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {formData.level}
              </Text>
            </View>
            <View style={styles.summaryStatItem}>
              <Ionicons name="calendar-outline" size={20} color={COLORS.primary} />
              <Text style={[styles.summaryStatText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {formData.duration_weeks} weeks
              </Text>
            </View>
            <View style={styles.summaryStatItem}>
              <Ionicons name="barbell-outline" size={20} color={COLORS.primary} />
              <Text style={[styles.summaryStatText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {exercises.length} exercises
              </Text>
            </View>
          </View>
        </View>

        <Text style={[styles.reviewSectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Exercises by Day ({exercises.length} total)
        </Text>

        {Object.keys(exercisesByDay).sort((a, b) => Number(a) - Number(b)).map(day => (
          <View key={day} style={[styles.dayReviewCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
            <View style={styles.dayReviewHeader}>
              <Text style={[styles.dayReviewTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                Day {day}
              </Text>
              <Text style={[styles.dayReviewCount, { color: COLORS.primary }]}>
                {exercisesByDay[Number(day)].length} exercises
              </Text>
            </View>
            
            {exercisesByDay[Number(day)].map((ex, idx) => (
              <View key={idx} style={styles.exerciseReviewItem}>
                <View style={styles.exerciseReviewLeft}>
                  <View style={[styles.exerciseReviewNumber, { backgroundColor: COLORS.primary + '20' }]}>
                    <Text style={[styles.exerciseReviewNumberText, { color: COLORS.primary }]}>
                      {idx + 1}
                    </Text>
                  </View>
                  <View>
                    <Text style={[styles.exerciseReviewName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                      {ex.name}
                    </Text>
                    <Text style={[styles.exerciseReviewDetail, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                      {ex.sets} × {ex.reps} {ex.weight && `• ${ex.weight}kg`}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.removeIconButton}
                  onPress={() => removeExercise(exercises.indexOf(ex))}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const renderNavigationButtons = () => (
    <View style={styles.navigationContainer}>
      {currentStep > 1 && (
        <TouchableOpacity
          style={[styles.navButton, styles.backBtn, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}
          onPress={() => setCurrentStep(currentStep - 1)}
        >
          <Ionicons name="arrow-back" size={20} color={dark ? COLORS.white : COLORS.greyscale900} />
          <Text style={[styles.backBtnText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Back
          </Text>
        </TouchableOpacity>
      )}
      
      {currentStep < 3 ? (
        <TouchableOpacity
          style={[styles.navButton, styles.nextBtn, { backgroundColor: COLORS.primary }]}
          onPress={() => setCurrentStep(currentStep + 1)}
        >
          <Text style={styles.nextBtnText}>Next</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={[styles.navButton, styles.createBtn, { backgroundColor: COLORS.primary }]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <>
              <Text style={styles.createBtnText}>Creating...</Text>
            </>
          ) : (
            <>
              <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} />
              <Text style={styles.createBtnText}>Create Plan</Text>
            </>
          )}
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {renderHeader()}
        {renderProgressBar()}
        
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </ScrollView>

        {renderNavigationButtons()}
      </KeyboardAvoidingView>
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    ...FONTS.h4,
    fontWeight: '600',
  },
  headerSubtitle: {
    ...FONTS.body4,
    marginTop: 2,
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 20,
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  stepContainer: {
    paddingBottom: 20,
  },
  stepTitle: {
    ...FONTS.h3,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    ...FONTS.body3,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    height: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    ...FONTS.body3,
  },
  textArea: {
    height: 100,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...FONTS.body3,
    textAlignVertical: 'top',
  },
  levelGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  levelCard: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  levelLabel: {
    ...FONTS.body3,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  categoryLabel: {
    ...FONTS.body3,
    fontWeight: '500',
  },
  rowInputs: {
    flexDirection: 'row',
  },
  clientSelector: {
    flexDirection: 'row',
  },
  clientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 12,
    gap: 8,
  },
  clientName: {
    ...FONTS.body3,
    fontWeight: '500',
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
  dayLabel: {
    ...FONTS.body3,
    fontWeight: '600',
  },
  exerciseBadge: {
    marginLeft: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseBadgeText: {
    ...FONTS.body4,
    fontWeight: 'bold',
    fontSize: 11,
  },
  exerciseFormCard: {
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  addExerciseButton: {
    flexDirection: 'row',
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  addExerciseButtonText: {
    ...FONTS.h4,
    fontWeight: '600',
    color: COLORS.white,
  },
  summaryCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  summaryTitle: {
    ...FONTS.h3,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  summaryDescription: {
    ...FONTS.body3,
    lineHeight: 22,
    marginBottom: 16,
  },
  summaryStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryStatItem: {
    alignItems: 'center',
    gap: 4,
  },
  summaryStatText: {
    ...FONTS.body3,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  reviewSectionTitle: {
    ...FONTS.h4,
    fontWeight: '600',
    marginBottom: 12,
  },
  dayReviewCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  dayReviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayReviewTitle: {
    ...FONTS.h4,
    fontWeight: '600',
  },
  dayReviewCount: {
    ...FONTS.body3,
    fontWeight: '500',
  },
  exerciseReviewItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  exerciseReviewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  exerciseReviewNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  exerciseReviewNumberText: {
    ...FONTS.body3,
    fontWeight: 'bold',
  },
  exerciseReviewName: {
    ...FONTS.body3,
    fontWeight: '600',
    marginBottom: 2,
  },
  exerciseReviewDetail: {
    ...FONTS.body4,
  },
  removeIconButton: {
    padding: 8,
  },
  navigationContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  navButton: {
    flex: 1,
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  backBtn: {
    flex: 0.4,
  },
  backBtnText: {
    ...FONTS.h4,
    fontWeight: '600',
  },
  nextBtn: {
    flex: 1,
  },
  nextBtnText: {
    ...FONTS.h4,
    fontWeight: '600',
    color: COLORS.white,
  },
  createBtn: {
    flex: 1,
  },
  createBtnText: {
    ...FONTS.h4,
    fontWeight: '600',
    color: COLORS.white,
  },
});
