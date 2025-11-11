import { View, Text, StyleSheet, Image, TouchableOpacity, FlatList } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-virtualized-view';
import { useTheme } from '@/theme/ThemeProvider';
import { COLORS, icons, images, SIZES } from '@/constants';
import SectionHeader from '@/components/SectionHeader';
import { featuredWorkouts, workouts } from '@/data';
import FeaturedWorkoutCard from '@/components/FeaturedWorkoutCard';
import HorizontalWorkoutCard from '@/components/HorizontalWorkoutCard';
import { NavigationProp, useNavigation } from '@react-navigation/native';

const Home = () => {
  const navigation = useNavigation<NavigationProp<any>>();
  const { dark, colors } = useTheme();
  /**
   * render header
   */
  const renderHeader = () => {
    return (
      <View style={styles.headerContainer}>
        <View style={styles.viewLeft}>
          <Image
            source={images.user1}
            resizeMode='contain'
            style={styles.userIcon}
          />
          <View style={styles.viewNameContainer}>
            <Text style={styles.greeeting}>Good Morning👋</Text>
            <Text style={[styles.title, {
              color: dark ? COLORS.white : COLORS.greyscale900
            }]}>Andrew Ainsley</Text>
          </View>
        </View>
        <View style={styles.viewRight}>
          <TouchableOpacity
            onPress={() => navigation.navigate("notifications")}>
            <Image
              source={icons.notificationBell2}
              resizeMode='contain'
              style={[styles.bellIcon, { tintColor: dark ? COLORS.white : COLORS.greyscale900 }]}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate("mybookmark")}>
            <Image
              source={icons.bookmarkOutline}
              resizeMode='contain'
              style={[styles.bookmarkIcon, { tintColor: dark ? COLORS.white : COLORS.greyscale900 }]}
            />
          </TouchableOpacity>
        </View>
      </View>
    )
  }
  /**
   * render featured workout
   */
  const renderFeaturedWorkout = () => {
    return (
      <View>
        <SectionHeader
          title="Featured Workout"
          subtitle="See All"
          onPress={() => navigation.navigate("featuredworkouts")}
        />
        <FlatList
          data={featuredWorkouts}
          keyExtractor={(item, index) => index.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <FeaturedWorkoutCard
              name={item.name}
              image={item.image}
              level={item.level}
              duration={item.duration}
              onPress={() => navigation.navigate("workoutdetails", { workout: item })}
            />
          )}
        />
      </View>
    )
  }
  /**
   * render workout levels
   */
  const renderWorkoutLevels = () => {
    const [selectedLevel, setSelectedLevel] = useState('All');
    const [filteredWorkouts, setFilteredWorkouts] = useState(workouts);

    /**
     * Filter workouts based on selected level
     */
    const filterWorkouts = (level: any) => {
      if (level === 'All') {
        setFilteredWorkouts(workouts);
      } else {
        const filtered = workouts.filter(workout => workout.level === level);
        setFilteredWorkouts(filtered);
      }
      setSelectedLevel(level);
    };

    return (
      <View>
        <SectionHeader
          title="Workout Levels"
          subtitle="See All"
          onPress={() => navigation.navigate("workoutlevels")}
        />
        <View style={styles.levelButtonsContainer}>
          <TouchableOpacity
            style={[styles.levelButton, selectedLevel === 'Beginner' && styles.selectedButton]}
            onPress={() => filterWorkouts('Beginner')}>
            <Text style={[styles.buttonText, selectedLevel === 'Beginner' && styles.selectedButtonText]}>
              Beginner
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.levelButton, selectedLevel === 'Intermediate' && styles.selectedButton]}
            onPress={() => filterWorkouts('Intermediate')}>
            <Text style={[styles.buttonText, selectedLevel === 'Intermediate' && styles.selectedButtonText]}>
              Intermediate
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.levelButton, selectedLevel === 'Advanced' && styles.selectedButton]}
            onPress={() => filterWorkouts('Advanced')}>
            <Text style={[styles.buttonText, selectedLevel === 'Advanced' && styles.selectedButtonText]}>
              Advanced
            </Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={filteredWorkouts}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <HorizontalWorkoutCard
              name={item.name}
              image={item.image}
              level={item.level}
              duration={item.duration}
              onPress={() => navigation.navigate("workoutdetails", { workout: item })}
            />
          )}
        />
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <ScrollView showsVerticalScrollIndicator={false}>
          {renderFeaturedWorkout()}
          {renderWorkoutLevels()}
        </ScrollView>
      </View>
    </SafeAreaView>
  )
};

const styles = StyleSheet.create({
  area: {
    flex: 1,
    backgroundColor: COLORS.white
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16
  },
  headerContainer: {
    flexDirection: "row",
    width: SIZES.width - 32,
    justifyContent: "space-between",
    alignItems: "center"
  },
  userIcon: {
    width: 48,
    height: 48,
    borderRadius: 32
  },
  viewLeft: {
    flexDirection: "row",
    alignItems: "center"
  },
  greeeting: {
    fontSize: 12,
    fontFamily: "regular",
    color: "gray",
    marginBottom: 4
  },
  title: {
    fontSize: 20,
    fontFamily: "bold",
    color: COLORS.greyscale900
  },
  viewNameContainer: {
    marginLeft: 12
  },
  viewRight: {
    flexDirection: "row",
    alignItems: "center"
  },
  bellIcon: {
    height: 24,
    width: 24,
    tintColor: COLORS.black,
    marginRight: 8
  },
  bookmarkIcon: {
    height: 24,
    width: 24,
    tintColor: COLORS.black
  },
  levelButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  levelButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: COLORS.primary
  },
  selectedButton: {
    backgroundColor: COLORS.primary,
  },
  buttonText: {
    fontFamily: 'semiBold',
    color: COLORS.primary
  },
  selectedButtonText: {
    color: 'white',
  },
})

export default Home