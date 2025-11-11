import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, icons } from '../constants';
import { useTheme } from '../theme/ThemeProvider';
import HorizontalWorkoutCard from '../components/HorizontalWorkoutCard';
import { workouts } from '../data';
import { ScrollView } from "react-native-virtualized-view";
import { NavigationProp, useNavigation } from '@react-navigation/native';

const WorkoutLevels = () => {
    const { colors, dark } = useTheme();
    const navigation = useNavigation<NavigationProp<any>>();
    /**
     * Render header
     */
    const renderHeader = () => {
        return (
            <View style={styles.headerContainer}>
                <View style={styles.headerLeft}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}>
                        <Image
                            source={icons.back}
                            resizeMode='contain'
                            style={[styles.backIcon, {
                                tintColor: dark ? COLORS.white : COLORS.greyscale900
                            }]}
                        />
                    </TouchableOpacity>
                    <Text style={[styles.headerTitle, {
                        color: dark ? COLORS.white : COLORS.greyscale900
                    }]}>
                        Workout Levels
                    </Text>
                </View>
                <TouchableOpacity>
                    <Image
                        source={icons.moreCircle}
                        resizeMode='contain'
                        style={[styles.moreIcon, {
                            tintColor: dark ? COLORS.secondaryWhite : COLORS.greyscale900
                        }]}
                    />
                </TouchableOpacity>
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
            <View style={styles.contentContainer}>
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
                    {renderWorkoutLevels()}
                </ScrollView>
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
    }
})

export default WorkoutLevels