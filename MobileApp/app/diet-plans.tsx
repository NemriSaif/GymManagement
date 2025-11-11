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
  ScrollView,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS, FONTS, icons } from '../constants';
import { dietService, DietPlan } from '../services/diet';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

export default function DietPlansScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [dietPlans, setDietPlans] = useState<DietPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isCoach = user?.role === 'coach';

  useEffect(() => {
    loadDietPlans();
  }, []);

  const loadDietPlans = async () => {
    try {
      setLoading(true);
      console.log('Loading diet plans for user:', user?.id, 'role:', user?.role);
      
      // Use different endpoints based on user role
      const response = isCoach 
        ? await dietService.getMyPlans()  // Coach views their created plans
        : await dietService.getAssignedPlans();  // Client views assigned plans
      
      console.log('Diet plans response:', response);
      
      if (response.success && response.data && Array.isArray(response.data)) {
        console.log('Diet plans loaded:', response.data.length);
        setDietPlans(response.data);
      } else {
        console.log('No diet plans found or invalid response format');
        setDietPlans([]);
      }
    } catch (error) {
      console.error('Error loading diet plans:', error);
      setDietPlans([]);
      Alert.alert('Error', 'Failed to load diet plans. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDietPlans();
    setRefreshing(false);
  };

  const formatNutrition = (calories?: number, protein?: number, carbs?: number, fat?: number) => {
    const parts = [];
    if (calories) parts.push(`${calories} cal`);
    if (protein) parts.push(`${protein}g protein`);
    if (carbs) parts.push(`${carbs}g carbs`);
    if (fat) parts.push(`${fat}g fat`);
    return parts.join(' • ');
  };

  const parseMeals = (mealsString: string) => {
    if (!mealsString || mealsString.trim() === '') {
      return ['No meals specified'];
    }
    
    try {
      const meals = JSON.parse(mealsString);
      if (Array.isArray(meals) && meals.length > 0) {
        return meals;
      }
      // If it's an empty array or not an array, fall back to string splitting
      return mealsString.split(/\n|;|\|/).filter(meal => meal.trim()).slice(0, 10); // Limit to 10 meals
    } catch {
      // If JSON parsing fails, treat as plain text and split
      const splitMeals = mealsString.split(/\n|;|\|/).filter(meal => meal.trim());
      return splitMeals.length > 0 ? splitMeals.slice(0, 10) : ['No meals specified'];
    }
  };

  const renderDietPlan = ({ item }: { item: DietPlan }) => {
    if (!item) return null;

    const meals = parseMeals(item.meals || '');
    const mealCount = meals.length;
    const hasNutrition = item.total_calories || item.total_protein || item.total_carbs || item.total_fat;

    return (
      <TouchableOpacity
        style={[
          styles.planCard,
          { backgroundColor: dark ? COLORS.dark3 : COLORS.white }
        ]}
        onPress={() => {
          console.log('Navigating to diet details:', item.id);
          router.push({
            pathname: '/diet-details/[id]',
            params: { id: item.id }
          });
        }}
        activeOpacity={0.7}
      >
        {/* Gradient Header */}
        <LinearGradient
          colors={['#FF6B6B', '#FF8E53']}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.cardHeader}>
            <View style={styles.dietBadge}>
              <Text style={styles.badgeText}>NUTRITION PLAN</Text>
            </View>
            <Ionicons name="restaurant-outline" size={24} color={COLORS.white} />
          </View>
          
          <Text style={styles.cardTitle} numberOfLines={1}>
            Diet Plan
          </Text>
          <Text style={styles.cardDate}>
            {item.created_at ? new Date(item.created_at).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric', 
              year: 'numeric' 
            }) : 'Recently created'}
          </Text>
        </LinearGradient>

        {/* Content Section */}
        <View style={styles.cardContent}>
          {/* Nutrition Stats */}
          {hasNutrition && (
            <View style={[styles.nutritionRow, { backgroundColor: dark ? COLORS.dark2 : '#FFF5F5' }]}>
              {item.total_calories && (
                <View style={styles.nutritionItem}>
                  <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {item.total_calories}
                  </Text>
                  <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    calories
                  </Text>
                </View>
              )}
              {item.total_protein && (
                <View style={styles.nutritionItem}>
                  <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {item.total_protein}g
                  </Text>
                  <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    protein
                  </Text>
                </View>
              )}
              {item.total_carbs && (
                <View style={styles.nutritionItem}>
                  <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {item.total_carbs}g
                  </Text>
                  <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    carbs
                  </Text>
                </View>
              )}
              {item.total_fat && (
                <View style={styles.nutritionItem}>
                  <Text style={[styles.nutritionValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    {item.total_fat}g
                  </Text>
                  <Text style={[styles.nutritionLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                    fats
                  </Text>
                </View>
              )}
            </View>
          )}

          {/* Meals Count & Preview */}
          <View style={styles.mealsSection}>
            <View style={styles.mealsSectionHeader}>
              <Ionicons name="fast-food-outline" size={20} color={COLORS.primary} />
              <Text style={[styles.mealsCount, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {mealCount} {mealCount === 1 ? 'Meal' : 'Meals'}
              </Text>
            </View>
            
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.mealsPreview}
            >
              {meals.slice(0, 3).map((meal, index) => (
                <View
                  key={index}
                  style={[
                    styles.mealChip,
                    { backgroundColor: dark ? COLORS.dark2 : '#F8F9FA' }
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                  <Text style={[
                    styles.mealChipText,
                    { color: dark ? COLORS.gray3 : COLORS.gray }
                  ]} numberOfLines={1}>
                    {typeof meal === 'string' 
                      ? meal 
                      : meal?.name || `Meal ${index + 1}`
                    }
                  </Text>
                </View>
              ))}
              {mealCount > 3 && (
                <View style={[styles.mealChip, { backgroundColor: COLORS.primary + '15' }]}>
                  <Text style={[styles.moreText, { color: COLORS.primary }]}>
                    +{mealCount - 3}
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>

          {/* Notes Preview */}
          {item.notes && (
            <View style={[styles.notesPreview, { backgroundColor: dark ? COLORS.dark2 : '#F8F9FA' }]}>
              <Ionicons name="document-text-outline" size={16} color={COLORS.primary} />
              <Text 
                style={[styles.notesText, { color: dark ? COLORS.gray3 : COLORS.gray }]} 
                numberOfLines={2}
              >
                {item.notes}
              </Text>
            </View>
          )}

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
            {isCoach ? 'My Diet Plans' : 'Assigned Diet Plans'}
          </Text>
          {isCoach && (
            <TouchableOpacity
              style={[styles.createButton, { backgroundColor: COLORS.primary }]}
              onPress={() => router.push('/create-diet')}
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
            ? 'Nutrition plans you\'ve created for your clients' 
            : 'Nutrition plans assigned by your coach'}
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
          {isCoach ? 'No Diet Plans Created' : 'No Diet Plans Yet'}
        </Text>
        <Text style={[
          styles.emptySubtitle,
          { color: dark ? COLORS.gray3 : COLORS.gray }
        ]}>
          {isCoach 
            ? 'You haven\'t created any diet plans yet. Tap the Create button to get started!' 
            : 'Your coach hasn\'t assigned any diet plans yet. Check back later or contact your coach!'}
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
            Loading your diet plans...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      <FlatList
        data={dietPlans}
        keyExtractor={(item) => item.id}
        renderItem={renderDietPlan}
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
          dietPlans.length === 0 && styles.emptyContentContainer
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
  dietBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: {
    ...FONTS.body4,
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 11,
  },
  cardTitle: {
    ...FONTS.h3,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 4,
  },
  cardDate: {
    ...FONTS.body4,
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
  },
  cardContent: {
    padding: 20,
    paddingTop: 16,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    ...FONTS.h4,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  nutritionLabel: {
    ...FONTS.body4,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  mealsSection: {
    marginBottom: 16,
  },
  mealsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  mealsCount: {
    ...FONTS.body3,
    fontWeight: '600',
    marginLeft: 8,
  },
  mealsPreview: {
    flexDirection: 'row',
  },
  mealChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    maxWidth: 150,
  },
  mealChipText: {
    ...FONTS.body4,
    fontSize: 13,
    marginLeft: 6,
    flex: 1,
  },
  moreText: {
    ...FONTS.body4,
    fontSize: 13,
    fontWeight: 'bold',
  },
  notesPreview: {
    flexDirection: 'row',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
  },
  notesText: {
    ...FONTS.body4,
    flex: 1,
    marginLeft: 8,
    lineHeight: 20,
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
