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
import { COLORS, FONTS, icons } from '../constants';
import { dietService } from '../services/diet';
import { userService } from '../services/user';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

interface Meal {
  meal_type: string;
  title: string;
  protein: string;
  carbs: string;
  fat: string;
  calories?: number;
  ingredients?: string[];
  instructions?: string;
  serving_size?: string;
  prep_time?: string;
  cook_time?: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
}

export default function CreateDietScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [currentStep, setCurrentStep] = useState(1);

  // Form state
  const [formData, setFormData] = useState({
    notes: '',
    client_id: '',
    goal: 'maintenance',
    total_calories: 0,
    total_protein: 0,
    total_carbs: 0,
    total_fat: 0
  });

  const [meals, setMeals] = useState<Meal[]>([]);

  // Meal form state
  const [mealForm, setMealForm] = useState({
    meal_type: 'breakfast',
    title: '',
    protein: '',
    carbs: '',
    fat: '',
    ingredients: '',
    instructions: '',
    serving_size: '',
    prep_time: '',
    cook_time: ''
  });

  const goals = [
    { value: 'maintenance', label: 'Maintenance', icon: 'analytics-outline', color: '#2196F3' },
    { value: 'weight_loss', label: 'Weight Loss', icon: 'trending-down-outline', color: '#F44336' },
    { value: 'muscle_gain', label: 'Muscle Gain', icon: 'fitness-outline', color: '#4CAF50' },
    { value: 'endurance', label: 'Endurance', icon: 'flash-outline', color: '#FF9800' }
  ];

  const mealTypes = [
    { value: 'breakfast', label: 'Breakfast', icon: 'sunny-outline' },
    { value: 'lunch', label: 'Lunch', icon: 'restaurant-outline' },
    { value: 'dinner', label: 'Dinner', icon: 'moon-outline' },
    { value: 'snack', label: 'Snack', icon: 'nutrition-outline' }
  ];

  const nextStep = () => {
    if (currentStep === 1) {
      if (user?.role === 'coach' && !formData.client_id) {
        Alert.alert('Error', 'Please select a client');
        return;
      }
    }
    if (currentStep === 2 && meals.length === 0) {
      Alert.alert('Notice', 'You haven\'t added any meals yet. Add at least one meal before proceeding.');
      return;
    }
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderProgressBar = () => {
    const steps = ['Basic Info', 'Add Meals', 'Review'];
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          {steps.map((step, index) => {
            const stepNumber = index + 1;
            const isActive = stepNumber === currentStep;
            const isCompleted = stepNumber < currentStep;
            
            return (
              <React.Fragment key={stepNumber}>
                <View style={styles.progressStep}>
                  <View style={[
                    styles.progressCircle,
                    {
                      backgroundColor: isActive || isCompleted ? COLORS.primary : (dark ? COLORS.dark3 : '#E0E0E0')
                    }
                  ]}>
                    {isCompleted ? (
                      <Ionicons name="checkmark" size={16} color={COLORS.white} />
                    ) : (
                      <Text style={[
                        styles.progressNumber,
                        { color: isActive || isCompleted ? COLORS.white : (dark ? COLORS.gray3 : COLORS.gray) }
                      ]}>
                        {stepNumber}
                      </Text>
                    )}
                  </View>
                  <Text style={[
                    styles.progressStepText,
                    {
                      color: isActive || isCompleted
                        ? (dark ? COLORS.white : COLORS.greyscale900)
                        : (dark ? COLORS.gray3 : COLORS.gray)
                    }
                  ]}>
                    {step}
                  </Text>
                </View>
                {index < steps.length - 1 && (
                  <View style={[
                    styles.progressLine,
                    { backgroundColor: isCompleted ? COLORS.primary : (dark ? COLORS.dark3 : '#E0E0E0') }
                  ]} />
                )}
              </React.Fragment>
            );
          })}
        </View>
      </View>
    );
  };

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

  const computeCalories = (protein: string, carbs: string, fat: string) => {
    const p = parseFloat(protein) || 0;
    const c = parseFloat(carbs) || 0;
    const f = parseFloat(fat) || 0;
    return Math.round(f * 9 + (p + c) * 4);
  };

  const recomputeTotals = (mealsArr: Meal[]) => {
    const totals = mealsArr.reduce((acc, meal) => {
      const p = parseFloat(meal.protein) || 0;
      const c = parseFloat(meal.carbs) || 0;
      const f = parseFloat(meal.fat) || 0;
      const cal = computeCalories(meal.protein, meal.carbs, meal.fat);
      acc.total_protein += p;
      acc.total_carbs += c;
      acc.total_fat += f;
      acc.total_calories += cal;
      return acc;
    }, { total_protein: 0, total_carbs: 0, total_fat: 0, total_calories: 0 });
    setFormData(prev => ({ ...prev, ...totals }));
  };

  const addMeal = () => {
    if (!mealForm.title.trim()) {
      Alert.alert('Error', 'Please add a meal title');
      return;
    }

    const newMeal: Meal = {
      ...mealForm,
      calories: computeCalories(mealForm.protein, mealForm.carbs, mealForm.fat),
      ingredients: mealForm.ingredients ? mealForm.ingredients.split(',').map(i => i.trim()) : undefined
    };

    const nextMeals = [...meals, newMeal];
    setMeals(nextMeals);
    recomputeTotals(nextMeals);

    setMealForm({
      meal_type: mealForm.meal_type,
      title: '',
      protein: '',
      carbs: '',
      fat: '',
      ingredients: '',
      instructions: '',
      serving_size: '',
      prep_time: '',
      cook_time: ''
    });
  };

  const removeMeal = (index: number) => {
    const nextMeals = meals.filter((_, i) => i !== index);
    setMeals(nextMeals);
    recomputeTotals(nextMeals);
  };

  const renderStep1 = () => (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      <Text style={[styles.stepTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        Basic Information
      </Text>
      
      {/* Goal Selection */}
      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Diet Goal *
        </Text>
        <View style={styles.goalGrid}>
          {goals.map((goal) => {
            const isSelected = formData.goal === goal.value;
            return (
              <TouchableOpacity
                key={goal.value}
                style={[
                  styles.goalCard,
                  {
                    backgroundColor: isSelected ? goal.color + '20' : (dark ? COLORS.dark3 : COLORS.white),
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? goal.color : (dark ? COLORS.dark2 : '#E0E0E0')
                  }
                ]}
                onPress={() => setFormData(prev => ({ ...prev, goal: goal.value }))}
              >
                <Ionicons
                  name={goal.icon as any}
                  size={32}
                  color={isSelected ? goal.color : (dark ? COLORS.gray3 : COLORS.gray)}
                />
                <Text style={[
                  styles.goalLabel,
                  {
                    color: isSelected ? goal.color : (dark ? COLORS.white : COLORS.greyscale900),
                    fontWeight: isSelected ? 'bold' : '600'
                  }
                ]}>
                  {goal.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Notes */}
      <View style={styles.inputGroup}>
        <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Notes (Optional)
        </Text>
        <TextInput
          style={[
            styles.textArea,
            {
              backgroundColor: dark ? COLORS.dark3 : COLORS.white,
              color: dark ? COLORS.white : COLORS.greyscale900,
              borderColor: dark ? COLORS.dark2 : '#E0E0E0'
            }
          ]}
          placeholder="Add any special instructions or notes..."
          placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
          multiline
          numberOfLines={4}
          value={formData.notes}
          onChangeText={(text) => setFormData(prev => ({ ...prev, notes: text }))}
        />
      </View>

      {/* Client Selection */}
      {user?.role === 'coach' && (
        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Select Client *
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.clientList}>
              {clients.map((client) => (
                <TouchableOpacity
                  key={client.id}
                  style={[
                    styles.clientChip,
                    {
                      backgroundColor: formData.client_id === client.id
                        ? COLORS.primary
                        : (dark ? COLORS.dark3 : COLORS.white),
                      borderWidth: 1,
                      borderColor: formData.client_id === client.id
                        ? COLORS.primary
                        : (dark ? COLORS.dark2 : '#E0E0E0')
                    }
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, client_id: client.id }))}
                >
                  <Ionicons
                    name="person"
                    size={16}
                    color={formData.client_id === client.id ? COLORS.white : (dark ? COLORS.gray3 : COLORS.gray)}
                  />
                  <Text style={[
                    styles.clientChipText,
                    {
                      color: formData.client_id === client.id
                        ? COLORS.white
                        : (dark ? COLORS.white : COLORS.greyscale900)
                    }
                  ]}>
                    {client.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}
    </ScrollView>
  );

  const renderStep2 = () => (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      <Text style={[styles.stepTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        Add Meals
      </Text>

      {/* Quick Add Meal Form */}
      <View style={[styles.mealFormCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
        <View style={styles.inputRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Meal Type
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.mealTypeRow}>
                {mealTypes.map((type) => (
                  <TouchableOpacity
                    key={type.value}
                    style={[
                      styles.mealTypeChip,
                      {
                        backgroundColor: mealForm.meal_type === type.value
                          ? COLORS.primary + '20'
                          : (dark ? COLORS.dark2 : '#F5F5F5'),
                        borderWidth: mealForm.meal_type === type.value ? 1 : 0,
                        borderColor: COLORS.primary
                      }
                    ]}
                    onPress={() => setMealForm(prev => ({ ...prev, meal_type: type.value }))}
                  >
                    <Ionicons
                      name={type.icon as any}
                      size={16}
                      color={mealForm.meal_type === type.value ? COLORS.primary : (dark ? COLORS.gray3 : COLORS.gray)}
                    />
                    <Text style={[
                      styles.mealTypeText,
                      {
                        color: mealForm.meal_type === type.value
                          ? COLORS.primary
                          : (dark ? COLORS.gray3 : COLORS.gray)
                      }
                    ]}>
                      {type.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Meal Title *
          </Text>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                color: dark ? COLORS.white : COLORS.greyscale900
              }
            ]}
            placeholder="e.g., Grilled Chicken Salad"
            placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
            value={mealForm.title}
            onChangeText={(text) => setMealForm(prev => ({ ...prev, title: text }))}
          />
        </View>

        <View style={styles.macroRow}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Protein (g)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                  color: dark ? COLORS.white : COLORS.greyscale900
                }
              ]}
              placeholder="0"
              placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              keyboardType="numeric"
              value={mealForm.protein}
              onChangeText={(text) => setMealForm(prev => ({ ...prev, protein: text }))}
            />
          </View>

          <View style={{ flex: 1, marginRight: 8 }}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Carbs (g)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                  color: dark ? COLORS.white : COLORS.greyscale900
                }
              ]}
              placeholder="0"
              placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              keyboardType="numeric"
              value={mealForm.carbs}
              onChangeText={(text) => setMealForm(prev => ({ ...prev, carbs: text }))}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Fat (g)
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: dark ? COLORS.dark2 : '#F5F5F5',
                  color: dark ? COLORS.white : COLORS.greyscale900
                }
              ]}
              placeholder="0"
              placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              keyboardType="numeric"
              value={mealForm.fat}
              onChangeText={(text) => setMealForm(prev => ({ ...prev, fat: text }))}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.addMealButton, { backgroundColor: COLORS.primary }]}
          onPress={addMeal}
        >
          <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
          <Text style={styles.addMealButtonText}>Add Meal</Text>
        </TouchableOpacity>
      </View>

      {/* Meals List */}
      {meals.length > 0 && (
        <View style={styles.mealsListSection}>
          <Text style={[styles.sectionSubtitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Added Meals ({meals.length})
          </Text>
          {meals.map((meal, index) => (
            <View
              key={index}
              style={[
                styles.mealCard,
                { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
              ]}
            >
              <View style={styles.mealCardHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.mealTypeTag}>
                    <Text style={[styles.mealTypeTagText, { color: COLORS.primary }]}>
                      {meal.meal_type.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={[styles.mealTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {meal.title}
                  </Text>
                  <Text style={[styles.mealCalories, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    {computeCalories(meal.protein, meal.carbs, meal.fat)} cal
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.removeMealButton, { backgroundColor: COLORS.error + '20' }]}
                  onPress={() => removeMeal(index)}
                >
                  <Ionicons name="trash-outline" size={20} color={COLORS.error} />
                </TouchableOpacity>
              </View>
              
              <View style={styles.mealMacros}>
                <View style={styles.macroChip}>
                  <Text style={[styles.macroValue, { color: COLORS.success }]}>P: {meal.protein}g</Text>
                </View>
                <View style={styles.macroChip}>
                  <Text style={[styles.macroValue, { color: COLORS.warning }]}>C: {meal.carbs}g</Text>
                </View>
                <View style={styles.macroChip}>
                  <Text style={[styles.macroValue, { color: COLORS.error }]}>F: {meal.fat}g</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );

  const renderStep3 = () => (
    <ScrollView style={styles.stepContainer} showsVerticalScrollIndicator={false}>
      <Text style={[styles.stepTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        Review & Create
      </Text>

      {/* Summary Card */}
      <View style={[styles.summaryCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
        <Text style={[styles.summaryTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Diet Plan Summary
        </Text>

        <View style={styles.summaryRow}>
          <Ionicons name="flag-outline" size={20} color={COLORS.primary} />
          <Text style={[styles.summaryLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Goal:
          </Text>
          <Text style={[styles.summaryValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {goals.find(g => g.value === formData.goal)?.label}
          </Text>
        </View>

        {user?.role === 'coach' && formData.client_id && (
          <View style={styles.summaryRow}>
            <Ionicons name="person-outline" size={20} color={COLORS.primary} />
            <Text style={[styles.summaryLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Client:
            </Text>
            <Text style={[styles.summaryValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {clients.find(c => c.id === formData.client_id)?.name}
            </Text>
          </View>
        )}

        <View style={styles.summaryRow}>
          <Ionicons name="restaurant-outline" size={20} color={COLORS.primary} />
          <Text style={[styles.summaryLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            Total Meals:
          </Text>
          <Text style={[styles.summaryValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {meals.length}
          </Text>
        </View>
      </View>

      {/* Nutrition Totals */}
      <View style={[styles.nutritionCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
        <Text style={[styles.summaryTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Daily Nutrition Totals
        </Text>
        <View style={styles.nutritionGrid}>
          <View style={styles.nutritionItem}>
            <Ionicons name="flame-outline" size={24} color={COLORS.primary} />
            <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {formData.total_calories}
            </Text>
            <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Calories
            </Text>
          </View>
          <View style={styles.nutritionItem}>
            <Ionicons name="fitness-outline" size={24} color={COLORS.success} />
            <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {formData.total_protein}g
            </Text>
            <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Protein
            </Text>
          </View>
          <View style={styles.nutritionItem}>
            <Ionicons name="leaf-outline" size={24} color={COLORS.warning} />
            <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {formData.total_carbs}g
            </Text>
            <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Carbs
            </Text>
          </View>
          <View style={styles.nutritionItem}>
            <Ionicons name="water-outline" size={24} color={COLORS.error} />
            <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {formData.total_fat}g
            </Text>
            <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Fats
            </Text>
          </View>
        </View>
      </View>

      {formData.notes && (
        <View style={[styles.notesCard, { backgroundColor: dark ? COLORS.dark3 : COLORS.white }]}>
          <Text style={[styles.summaryTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Notes
          </Text>
          <Text style={[styles.notesText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            {formData.notes}
          </Text>
        </View>
      )}
    </ScrollView>
  );

  const handleSubmit = async () => {
    if (meals.length === 0) {
      Alert.alert('Error', 'Please add at least one meal');
      return;
    }

    if (user?.role === 'coach' && !formData.client_id) {
      Alert.alert('Error', 'Please select a client');
      return;
    }

    try {
      setLoading(true);

      const dietData = {
        ...formData,
        meals: JSON.stringify(meals),
        coach_id: user?.id
      };

      const response = await dietService.createPlan(dietData);

      if (response.success) {
        Alert.alert('Success', 'Diet plan created successfully!', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      } else {
        Alert.alert('Error', 'Failed to create diet plan');
      }
    } catch (error) {
      console.error('Error creating diet:', error);
      Alert.alert('Error', 'Failed to create diet plan. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={[styles.header, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Create Diet Plan
          </Text>
          <View style={{ width: 40 }} />
        </View>

        {/* Progress Bar */}
        {renderProgressBar()}

        {/* Step Content */}
        <View style={{ flex: 1 }}>
          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
        </View>

        {/* Navigation Buttons */}
        <View style={[styles.navigationContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          {currentStep > 1 && (
            <TouchableOpacity
              style={[styles.navButton, styles.backNavButton]}
              onPress={prevStep}
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.primary} />
              <Text style={[styles.navButtonText, { color: COLORS.primary }]}>Back</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[
              styles.navButton,
              styles.nextNavButton,
              { backgroundColor: loading ? COLORS.gray : COLORS.primary },
              currentStep === 1 ? { marginLeft: 'auto' } : {}
            ]}
            onPress={currentStep === 3 ? handleSubmit : nextStep}
            disabled={loading}
          >
            <Text style={[styles.navButtonText, { color: COLORS.white }]}>
              {loading ? 'Creating...' : currentStep === 3 ? 'Create Plan' : 'Next'}
            </Text>
            <Ionicons name={currentStep === 3 ? "checkmark" : "arrow-forward"} size={20} color={COLORS.white} />
          </TouchableOpacity>
        </View>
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
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + '20',
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerTitle: {
    ...FONTS.h3,
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 24,
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    ...FONTS.h4,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    ...FONTS.body4,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    ...FONTS.body4,
    borderWidth: 1,
    borderColor: COLORS.gray + '40',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
  },
  textArea: {
    ...FONTS.body4,
    borderWidth: 1,
    borderColor: COLORS.gray + '40',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  caloriesDisplay: {
    ...FONTS.body4,
    fontWeight: '600',
    textAlign: 'center',
    paddingVertical: 12,
  },
  mealTypeButtons: {
    flexDirection: 'row',
  },
  mealTypeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.gray + '40',
  },
  mealTypeButtonText: {
    ...FONTS.body4,
    fontWeight: '600',
  },
  goalButtons: {
    flexDirection: 'row',
  },
  goalButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.gray + '40',
  },
  goalButtonText: {
    ...FONTS.body4,
    fontSize: 12,
    fontWeight: '600',
  },
  clientButtons: {
    flexDirection: 'row',
  },
  clientButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.gray + '40',
  },
  clientButtonText: {
    ...FONTS.body4,
    fontSize: 12,
    fontWeight: '600',
  },
  totalsSection: {
    borderRadius: 8,
    padding: 16,
    marginTop: 16,
  },
  totalsTitle: {
    ...FONTS.body4,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  totalsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalItem: {
    alignItems: 'center',
    flex: 1,
  },
  totalValue: {
    ...FONTS.h4,
    fontWeight: 'bold',
  },
  totalLabel: {
    ...FONTS.body4,
    marginTop: 4,
  },
  addButton: {
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  addButtonText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: '600',
  },
  emptyText: {
    ...FONTS.body4,
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 16,
  },
  mealItem: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  mealHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealName: {
    ...FONTS.body4,
    fontWeight: '600',
    flex: 1,
  },
  removeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  mealNutrition: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
    gap: 6,
  },
  nutritionChip: {
    ...FONTS.body4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '600',
  },
  mealDetail: {
    ...FONTS.body4,
    marginBottom: 4,
    lineHeight: 18,
  },
  mealDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
  },
  detailChip: {
    ...FONTS.body4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '600',
  },
  submitContainer: {
    marginTop: 8,
    marginBottom: 32,
  },
  submitButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Progress Bar Styles
  progressContainer: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray + '20',
  },
  progressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressStep: {
    alignItems: 'center',
  },
  progressCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  progressNumber: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  progressStepText: {
    fontSize: 10,
    fontWeight: '600',
  },
  progressLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  progressLine: {
    flex: 1,
    height: 2,
    marginHorizontal: 8,
    marginBottom: 30,
  },
  // Step Container
  stepContainer: {
    flex: 1,
    padding: 16,
  },
  stepTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  // Goal Cards
  goalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  goalCard: {
    width: '48%',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 8,
  },
  goalLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  // Client List
  clientList: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 8,
  },
  clientChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  clientChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Meal Form Card
  mealFormCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  mealTypeRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 8,
  },
  mealTypeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 4,
  },
  mealTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  macroRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  addMealButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
    gap: 8,
  },
  addMealButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Meals List
  mealsListSection: {
    marginTop: 16,
  },
  sectionSubtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  mealCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  mealCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mealTypeTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primary + '20',
  },
  mealTypeTagText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  mealTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  mealCalories: {
    fontSize: 14,
  },
  removeMealButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealMacros: {
    flexDirection: 'row',
    gap: 8,
  },
  macroChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: COLORS.gray + '20',
  },
  macroValue: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Review Step
  summaryCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  summaryLabel: {
    fontSize: 14,
    marginRight: 8,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  nutritionCard: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  nutritionItem: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 8,
    backgroundColor: COLORS.gray + '10',
  },
  nutritionValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  nutritionLabel: {
    fontSize: 12,
  },
  notesCard: {
    padding: 16,
    borderRadius: 12,
  },
  notesText: {
    fontSize: 14,
    lineHeight: 20,
  },
  // Navigation Buttons
  navigationContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.gray + '20',
  },
  navButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  backNavButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  nextNavButton: {
    backgroundColor: COLORS.primary,
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});
