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
import { COLORS, FONTS, icons } from '../../constants';
import { dietService, DietPlan } from '../../services/diet';
import { router, useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function DietDetailsScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const { id } = params;
  
  const [dietPlan, setDietPlan] = useState<DietPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMealType, setSelectedMealType] = useState<string>('all');
  
  const isCoach = user?.role === 'coach';

  const mealTypeFilters = [
    { value: 'all', label: 'All Meals', icon: 'apps' },
    { value: 'breakfast', label: 'Breakfast', icon: 'sunny' },
    { value: 'lunch', label: 'Lunch', icon: 'restaurant' },
    { value: 'dinner', label: 'Dinner', icon: 'moon' },
    { value: 'snack', label: 'Snacks', icon: 'nutrition' },
  ];

  useEffect(() => {
    if (id) {
      loadDietPlan();
    }
  }, [id]);

  const loadDietPlan = async () => {
    try {
      setLoading(true);
      console.log('Loading diet plan details for ID:', id);
      
      const response = await dietService.getPlanDetails(id as string);
      console.log('Diet plan details loaded:', response.data);
      
      if (response.success && response.data) {
        setDietPlan(response.data);
      }
    } catch (error) {
      console.error('Error loading diet plan details:', error);
      Alert.alert('Error', 'Failed to load diet plan details');
    } finally {
      setLoading(false);
    }
  };

  const parseMeals = (mealsString: string) => {
    console.log('Parsing meals string:', mealsString);
    try {
      const meals = JSON.parse(mealsString);
      if (Array.isArray(meals)) {
        console.log('Meals parsed as JSON array:', meals);
        return meals;
      }
      console.log('Meals parsed as JSON but not array:', meals);
      return mealsString.split(/\n|;|\|/).filter(meal => meal.trim());
    } catch {
      console.log('Meals string splitting by delimiter');
      const splitMeals = mealsString.split(/\n|;|\|/).filter(meal => meal.trim());
      console.log('Split meals:', splitMeals);
      return splitMeals;
    }
  };

  const renderHeader = () => {
    if (!dietPlan) {
      return (
        <View style={[styles.header, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.iconButton, { backgroundColor: dark ? COLORS.dark3 : 'rgba(255,255,255,0.9)' }]}
          >
            <Ionicons name="arrow-back" size={24} color={dark ? COLORS.white : COLORS.greyscale900} />
          </TouchableOpacity>
          <Text style={[
            styles.headerTitle,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Diet Plan Details
          </Text>
          <View style={{ width: 40 }} />
        </View>
      );
    }

    return (
      <LinearGradient
        colors={['#FF6B6B', '#FF8E53']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroSection}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: 'rgba(255,255,255,0.3)' }]}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.white} />
        </TouchableOpacity>

        <View style={styles.heroContent}>
          <View style={styles.heroIconContainer}>
            <Ionicons name="nutrition-outline" size={48} color={COLORS.white} />
          </View>
          <Text style={styles.heroTitle}>Diet Plan</Text>
          <Text style={styles.heroSubtitle}>Personalized Nutrition Guide</Text>
          
          {/* Quick Stats */}
          <View style={styles.quickStats}>
            {dietPlan.total_calories && (
              <View style={styles.quickStatItem}>
                <Ionicons name="flame" size={20} color={COLORS.white} />
                <Text style={styles.quickStatText}>{dietPlan.total_calories} cal</Text>
              </View>
            )}
            {dietPlan.meals && Array.isArray(dietPlan.meals) && (
              <View style={styles.quickStatItem}>
                <Ionicons name="restaurant" size={20} color={COLORS.white} />
                <Text style={styles.quickStatText}>{dietPlan.meals.length} meals</Text>
              </View>
            )}
          </View>
        </View>
      </LinearGradient>
    );
  };

  const renderNutritionInfo = () => {
    if (!dietPlan) return null;

    const hasNutrition = dietPlan.total_calories || dietPlan.total_protein || dietPlan.total_carbs || dietPlan.total_fat;
    
    if (!hasNutrition) return null;

    return (
      <View style={[
        styles.nutritionCard,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          Nutrition Information
        </Text>
        <View style={styles.nutritionGrid}>
          {dietPlan.total_calories && (
            <View style={styles.nutritionItem}>
              <Text style={[styles.nutritionValue, { color: COLORS.primary }]}>
                {dietPlan.total_calories}
              </Text>
              <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Calories
              </Text>
            </View>
          )}
          {dietPlan.total_protein && (
            <View style={styles.nutritionItem}>
              <Text style={[styles.nutritionValue, { color: COLORS.success }]}>
                {dietPlan.total_protein}g
              </Text>
              <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Protein
              </Text>
            </View>
          )}
          {dietPlan.total_carbs && (
            <View style={styles.nutritionItem}>
              <Text style={[styles.nutritionValue, { color: COLORS.warning }]}>
                {dietPlan.total_carbs}g
              </Text>
              <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Carbs
              </Text>
            </View>
          )}
          {dietPlan.total_fat && (
            <View style={styles.nutritionItem}>
              <Text style={[styles.nutritionValue, { color: COLORS.error }]}>
                {dietPlan.total_fat}g
              </Text>
              <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Fat
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderMeals = () => {
    if (!dietPlan) return null;

    const meals = parseMeals(dietPlan.meals);
    
    // Filter meals based on selected type
    const filteredMeals = selectedMealType === 'all' 
      ? meals 
      : meals.filter((meal: any) => {
          if (typeof meal === 'object' && meal.meal_type) {
            return meal.meal_type === selectedMealType;
          }
          return false;
        });

    return (
      <View style={[
        styles.mealsCard,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <View style={styles.mealsHeader}>
          <Text style={[
            styles.sectionTitle,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Meals ({filteredMeals.length})
          </Text>
        </View>

        {/* Meal Type Filter Tabs */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.filterScrollView}
          contentContainerStyle={styles.filterContainer}
        >
          {mealTypeFilters.map((filter) => {
            const isSelected = selectedMealType === filter.value;
            const mealCount = filter.value === 'all' 
              ? meals.length 
              : meals.filter((m: any) => typeof m === 'object' && m.meal_type === filter.value).length;
            
            return (
              <TouchableOpacity
                key={filter.value}
                style={[
                  styles.filterTab,
                  {
                    backgroundColor: isSelected 
                      ? COLORS.primary 
                      : (dark ? COLORS.dark2 : '#F5F5F5'),
                    borderWidth: isSelected ? 0 : 1,
                    borderColor: dark ? COLORS.dark1 : '#E0E0E0'
                  }
                ]}
                onPress={() => setSelectedMealType(filter.value)}
              >
                <Ionicons 
                  name={filter.icon as any} 
                  size={18} 
                  color={isSelected ? COLORS.white : (dark ? COLORS.gray3 : COLORS.gray)} 
                />
                <Text style={[
                  styles.filterTabText,
                  {
                    color: isSelected 
                      ? COLORS.white 
                      : (dark ? COLORS.gray3 : COLORS.gray)
                  }
                ]}>
                  {filter.label}
                </Text>
                <View style={[
                  styles.filterBadge,
                  {
                    backgroundColor: isSelected 
                      ? 'rgba(255,255,255,0.3)' 
                      : (dark ? COLORS.dark3 : COLORS.white)
                  }
                ]}>
                  <Text style={[
                    styles.filterBadgeText,
                    {
                      color: isSelected 
                        ? COLORS.white 
                        : (dark ? COLORS.white : COLORS.greyscale900)
                    }
                  ]}>
                    {mealCount}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Filtered Meals List */}
        {filteredMeals.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="restaurant-outline" size={48} color={dark ? COLORS.gray3 : COLORS.gray} />
            <Text style={[
              styles.emptyStateText,
              { color: dark ? COLORS.gray3 : COLORS.gray }
            ]}>
              No {selectedMealType === 'all' ? 'meals' : selectedMealType} found
            </Text>
          </View>
        ) : (
          filteredMeals.map((meal, index) => {
          const isObject = typeof meal === 'object' && meal !== null;
          const mealTitle = isObject ? (meal.title || meal.name || `Meal ${index + 1}`) : meal;
          const mealType = isObject ? meal.meal_type : '';
          
          return (
            <View
              key={index}
              style={[
                styles.mealCard,
                { backgroundColor: dark ? COLORS.dark2 : COLORS.white }
              ]}
            >
              {/* Meal Header */}
              <View style={styles.mealCardHeader}>
                <View style={{ flex: 1 }}>
                  {mealType && (
                    <View style={[styles.mealTypeTag, { backgroundColor: COLORS.primary + '20' }]}>
                      <Ionicons 
                        name={
                          mealType === 'breakfast' ? 'sunny' : 
                          mealType === 'lunch' ? 'restaurant' : 
                          mealType === 'dinner' ? 'moon' : 
                          'nutrition'
                        } 
                        size={12} 
                        color={COLORS.primary} 
                      />
                      <Text style={[styles.mealTypeText, { color: COLORS.primary }]}>
                        {mealType.toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <Text style={[
                    styles.mealTitle,
                    { color: dark ? COLORS.white : COLORS.greyscale900 }
                  ]}>
                    {mealTitle}
                  </Text>
                </View>
                <View style={[styles.mealBadge, { backgroundColor: COLORS.primary }]}>
                  <Text style={styles.mealBadgeText}>{index + 1}</Text>
                </View>
              </View>

              {/* Nutrition Info */}
              {isObject && (meal.protein || meal.carbs || meal.fat || meal.calories) && (
                <View style={styles.nutritionRow}>
                  {meal.calories && (
                    <View style={styles.nutritionItem}>
                      <Ionicons name="flame" size={16} color={COLORS.primary} />
                      <Text style={[styles.mealNutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                        {meal.calories}
                      </Text>
                      <Text style={[styles.nutritionUnit, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        cal
                      </Text>
                    </View>
                  )}
                  {meal.protein && (
                    <View style={styles.nutritionItem}>
                      <Ionicons name="fitness" size={16} color={COLORS.success} />
                      <Text style={[styles.mealNutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                        {meal.protein}g
                      </Text>
                      <Text style={[styles.nutritionUnit, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        protein
                      </Text>
                    </View>
                  )}
                  {meal.carbs && (
                    <View style={styles.nutritionItem}>
                      <Ionicons name="leaf" size={16} color={COLORS.warning} />
                      <Text style={[styles.mealNutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                        {meal.carbs}g
                      </Text>
                      <Text style={[styles.nutritionUnit, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        carbs
                      </Text>
                    </View>
                  )}
                  {meal.fat && (
                    <View style={styles.nutritionItem}>
                      <Ionicons name="water" size={16} color={COLORS.error} />
                      <Text style={[styles.mealNutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                        {meal.fat}g
                      </Text>
                      <Text style={[styles.nutritionUnit, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        fat
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Description */}
              {isObject && meal.description && (
                <Text style={[
                  styles.mealDesc,
                  { color: dark ? COLORS.gray3 : COLORS.gray }
                ]}>
                  {meal.description}
                </Text>
              )}

              {/* Ingredients */}
              {isObject && meal.ingredients && (
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <Ionicons name="leaf-outline" size={16} color={COLORS.success} />
                    <Text style={[styles.detailLabel, { color: dark ? COLORS.gray2 : COLORS.gray }]}>
                      Ingredients
                    </Text>
                  </View>
                  <Text style={[
                    styles.detailText,
                    { color: dark ? COLORS.gray3 : COLORS.gray }
                  ]}>
                    {Array.isArray(meal.ingredients) 
                      ? meal.ingredients.join(', ')
                      : meal.ingredients
                    }
                  </Text>
                </View>
              )}

              {/* Instructions */}
              {isObject && meal.instructions && (
                <View style={styles.detailSection}>
                  <View style={styles.detailHeader}>
                    <Ionicons name="reader-outline" size={16} color={COLORS.primary} />
                    <Text style={[styles.detailLabel, { color: dark ? COLORS.gray2 : COLORS.gray }]}>
                      Instructions
                    </Text>
                  </View>
                  <Text style={[
                    styles.detailText,
                    { color: dark ? COLORS.gray3 : COLORS.gray }
                  ]}>
                    {meal.instructions}
                  </Text>
                </View>
              )}

              {/* Additional Details */}
              {isObject && (meal.serving_size || meal.prep_time || meal.cook_time) && (
                <View style={styles.mealFooter}>
                  {meal.serving_size && (
                    <View style={styles.footerChip}>
                      <Ionicons name="restaurant-outline" size={14} color={COLORS.info} />
                      <Text style={[styles.footerChipText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        {meal.serving_size}
                      </Text>
                    </View>
                  )}
                  {meal.prep_time && (
                    <View style={styles.footerChip}>
                      <Ionicons name="time-outline" size={14} color={COLORS.warning} />
                      <Text style={[styles.footerChipText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        Prep: {meal.prep_time}min
                      </Text>
                    </View>
                  )}
                  {meal.cook_time && (
                    <View style={styles.footerChip}>
                      <Ionicons name="flame-outline" size={14} color={COLORS.error} />
                      <Text style={[styles.footerChipText, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                        Cook: {meal.cook_time}min
                      </Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          );
        })
        )}
      </View>
    );
  };

  const renderNotes = () => {
    if (!dietPlan || !dietPlan.notes) return null;

    return (
      <View style={[
        styles.notesCard,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          Notes
        </Text>
        <Text style={[
          styles.notesText,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          {dietPlan.notes}
        </Text>
      </View>
    );
  };

  const renderCoachInfo = () => {
    if (!dietPlan) return null;
    
    // Show client info for coaches, coach info for clients
    const displayPerson = isCoach ? dietPlan.client : dietPlan.coach;
    const displayLabel = isCoach ? 'Your Client' : 'Your Coach';
    
    if (!displayPerson) return null;

    return (
      <View style={[
        styles.coachCard,
        { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
      ]}>
        <Text style={[
          styles.sectionTitle,
          { color: dark ? COLORS.white : COLORS.greyscale900 }
        ]}>
          {displayLabel}
        </Text>
        <View style={styles.coachInfo}>
          <View style={[styles.coachAvatar, { backgroundColor: COLORS.primary + '20' }]}>
            <Ionicons name="person" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.coachDetails}>
            <Text style={[
              styles.coachName,
              { color: dark ? COLORS.white : COLORS.greyscale900 }
            ]}>
              {displayPerson.name}
            </Text>
            <Text style={[
              styles.coachEmail,
              { color: dark ? COLORS.gray3 : COLORS.gray }
            ]}>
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

  if (!dietPlan) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        {renderHeader()}
        <View style={styles.errorContainer}>
          <Text style={[
            styles.errorText,
            { color: dark ? COLORS.white : COLORS.greyscale900 }
          ]}>
            Diet plan not found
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
        {renderNutritionInfo()}
        {renderMeals()}
        {renderNotes()}
        {renderCoachInfo()}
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
  // Hero Section
  heroSection: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  heroContent: {
    alignItems: 'center',
    marginTop: 20,
  },
  heroIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heroTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 8,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 20,
  },
  quickStats: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 8,
  },
  quickStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  quickStatText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    ...FONTS.h4,
  },
  nutritionCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  mealsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  notesCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  coachCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    ...FONTS.h4,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  nutritionItem: {
    alignItems: 'center',
    marginBottom: 16,
  },
  nutritionValue: {
    ...FONTS.h3,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  nutritionLabel: {
    ...FONTS.body4,
    fontSize: 12,
  },
  // Meal Card Styles
  mealCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  mealCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  mealTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
    alignSelf: 'flex-start',
    gap: 4,
  },
  mealTypeText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
  mealTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  mealBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealBadgeText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  nutritionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.gray + '20',
    marginBottom: 12,
  },
  mealNutritionValue: {
    fontSize: 16,
    fontWeight: 'bold',
    marginHorizontal: 4,
  },
  nutritionUnit: {
    fontSize: 12,
  },
  mealDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
    fontStyle: 'italic',
  },
  detailSection: {
    marginTop: 8,
    marginBottom: 8,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  detailText: {
    fontSize: 13,
    lineHeight: 20,
    paddingLeft: 22,
  },
  mealFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: COLORS.gray + '20',
  },
  footerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: COLORS.gray + '10',
  },
  footerChipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  mealItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  mealNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  mealNumberText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: 'bold',
  },
  mealText: {
    ...FONTS.body3,
    flex: 1,
    lineHeight: 20,
  },
  notesText: {
    ...FONTS.body3,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  coachInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  coachAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  coachDetails: {
    flex: 1,
  },
  coachName: {
    ...FONTS.body3,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  coachEmail: {
    ...FONTS.body4,
  },
  messageButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  filterScrollView: {
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 4,
  },
  filterTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  filterBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    marginTop: 12,
    fontStyle: 'italic',
  },
  expandButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  expandText: {
    ...FONTS.body4,
    fontWeight: '600',
  },
  mealContent: {
    flex: 1,
  },
  mealDescription: {
    ...FONTS.body4,
    marginTop: 4,
    fontStyle: 'italic',
  },
  mealNutrition: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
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
  showMoreButton: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  showMoreText: {
    ...FONTS.body4,
    fontWeight: '600',
  },
  ingredientsSection: {
    marginTop: 8,
  },
  sectionLabel: {
    ...FONTS.body4,
    fontWeight: '600',
    marginBottom: 4,
  },
  ingredientsText: {
    ...FONTS.body4,
    lineHeight: 20,
  },
  instructionsSection: {
    marginTop: 8,
  },
  instructionsText: {
    ...FONTS.body4,
    lineHeight: 20,
  },
  detailsSection: {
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
  nutritionChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
});
