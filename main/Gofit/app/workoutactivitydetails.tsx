import { View, StyleSheet, FlatList } from 'react-native';
import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { COLORS, SIZES } from '../constants';
import { workoutActivities } from '../data';
import { ScrollView } from "react-native-virtualized-view";
import WorkoutActivityCard from '../components/WorkoutActivityCard';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { NavigationProp, useNavigation } from '@react-navigation/native';

const WorkoutActivityDetails = () => {
    const navigation = useNavigation<NavigationProp<any>>();
    const { dark, colors } = useTheme();

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Header title="Workout Activity" />
                <ScrollView
                    contentContainerStyle={[styles.contentContainer, {
                        backgroundColor: dark ? COLORS.dark1 : COLORS.secondaryWhite,
                    }]}
                    showsVerticalScrollIndicator={false}>
                    <FlatList
                        data={workoutActivities}
                        keyExtractor={(item, index) => index.toString()}
                        renderItem={({ item }) => (
                            <WorkoutActivityCard
                                image={item.image}
                                name={item.name}
                                duration={item.duration}
                                onPress={() => console.log(item)}
                            />
                        )}
                    />
                </ScrollView>
            </View>
            <View style={[styles.bookBottomContainer, {
                backgroundColor: dark ? COLORS.dark1 : COLORS.white,
                borderTopColor: dark ? COLORS.dark1 : COLORS.white,
            }]}>
                <Button
                    title="START"
                    filled
                    style={styles.bookingBtn}
                    onPress={() => navigation.navigate("workoutstart")}
                />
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
        backgroundColor: COLORS.secondaryWhite,
        marginVertical: 22
    },
    bookBottomContainer: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        width: SIZES.width,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        height: 104,
        backgroundColor: COLORS.white,
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderTopRightRadius: 32,
        borderTopLeftRadius: 32,
        borderTopColor: COLORS.white,
        borderTopWidth: 1,
    },
    bookingBtn: {
        width: SIZES.width - 32
    },
})

export default WorkoutActivityDetails