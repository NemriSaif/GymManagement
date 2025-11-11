import { View, StyleSheet, FlatList } from 'react-native';
import React from 'react';
import { COLORS } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { ScrollView } from 'react-native-virtualized-view';
import { finishedWorkouts } from '../data';
import HorizontalWorkoutCard from '../components/HorizontalWorkoutCard';
import { useTheme } from '../theme/ThemeProvider';
import { NavigationProp, useNavigation } from '@react-navigation/native';

const FinishedWorkouts = () => {
    const { colors } = useTheme();
    const navigation = useNavigation<NavigationProp<any>>();

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Header title="Finished Workouts" />
                <ScrollView
                    contentContainerStyle={styles.contentContainer}
                    showsVerticalScrollIndicator={false}>
                    <FlatList
                        data={finishedWorkouts}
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
    contentContainer: {
        marginVertical: 12
    }
})

export default FinishedWorkouts