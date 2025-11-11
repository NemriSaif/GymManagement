import { View, Text, StyleSheet, TouchableOpacity, FlatList, TextInput, Image } from 'react-native';
import React, { useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { workouts } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { COLORS, icons, SIZES } from '@/constants';
import HorizontalWorkoutCard from '@/components/HorizontalWorkoutCard';
import { NavigationProp, useNavigation } from '@react-navigation/native';

const Discover = () => {
  const navigation = useNavigation<NavigationProp<any>>();
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [filteredWorkouts, setFilteredWorkouts] = useState(workouts);
  const [searchQuery, setSearchQuery] = useState('');

  const { colors, dark } = useTheme();

  useEffect(() => {
    handleSearch();
  }, [searchQuery]);

  const handleSearch = () => {
    const searchWorkouts = workouts.filter((workout) =>
      workout.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredWorkouts(searchWorkouts);
  };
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
    <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View>
          <View style={styles.contentContainer}>
            {/* Search bar */}
            <View
              style={[styles.searchBarContainer, {
                backgroundColor: dark ? COLORS.dark2 : COLORS.secondaryWhite
              }]}>
              <TouchableOpacity
                onPress={handleSearch}>
                <Image
                  source={icons.search2}
                  resizeMode='contain'
                  style={[styles.searchIcon, {
                    tintColor: dark ? COLORS.grayscale400 : COLORS.greyScale800
                  }]}
                />
              </TouchableOpacity>
              <TextInput
                placeholder='Search'
                placeholderTextColor={dark ? COLORS.grayscale400 : COLORS.greyScale800}
                style={[styles.searchInput, {
                  color: dark ? COLORS.white : COLORS.greyscale900
                }]}
                value={searchQuery}
                onChangeText={(text) => setSearchQuery(text)}
              />
            </View>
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
        </View>
      </View>
    </SafeAreaView>
  )
};

const styles = StyleSheet.create({
  area: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  headerContainer: {
    flexDirection: "row",
    width: SIZES.width - 32,
    justifyContent: "space-between",
    marginBottom: 0
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center"
  },
  backIcon: {
    height: 24,
    width: 24,
    tintColor: COLORS.black
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: 'bold',
    color: COLORS.black,
    marginLeft: 16
  },
  moreIcon: {
    width: 24,
    height: 24,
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
  contentContainer: {
    marginVertical: 22
  },
  searchBarContainer: {
    width: SIZES.width - 32,
    backgroundColor: "#f5f5f5",
    padding: 16,
    borderRadius: 12,
    height: 52,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center"
  },
  searchIcon: {
    height: 24,
    width: 24,
    tintColor: COLORS.greyScale800
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: "regular",
    marginHorizontal: 8
  },
  filterIcon: {
    width: 24,
    height: 24,
    tintColor: COLORS.primary
  },
})

export default Discover