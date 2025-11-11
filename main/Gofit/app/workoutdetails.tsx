import { View, Text, TouchableOpacity, Image, StatusBar, StyleSheet, FlatList } from 'react-native'
import React, { useState } from 'react'
import { COLORS, SIZES, icons, images } from '../constants';
import { useTheme } from '../theme/ThemeProvider';
import Button from '../components/Button';
import SectionHeader from '../components/SectionHeader';
import { workoutActivities } from '../data';
import { ScrollView } from "react-native-virtualized-view";
import { NavigationProp, useNavigation } from '@react-navigation/native';
import AutoSlider from '@/components/AutoSlider';
import WorkoutActivityCard from '@/components/WorkoutActivityCard';

const WorkoutDetails = () => {
    const navigation = useNavigation<NavigationProp<any>>();
    const { dark } = useTheme();

    // Slider images
    const sliderImages = [
        images.mainImage1,
        images.mainImage2,
        images.mainImage3,
        images.mainImage4,
        images.mainImage5,
        images.mainImage6,
    ];

    // render header
    const renderHeader = () => {
        const [isFavorite, setIsFavorite] = useState(false);

        return (
            <View style={styles.headerContainer}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}>
                    <Image
                        source={icons.back}
                        resizeMode='contain'
                        style={styles.backIcon}
                    />
                </TouchableOpacity>
                <View style={styles.iconContainer}>
                    <TouchableOpacity
                        onPress={() => setIsFavorite(!isFavorite)}>
                        <Image
                            source={isFavorite ? icons.heart2 : icons.heart2Outline}
                            resizeMode='contain'
                            style={styles.bookmarkIcon}
                        />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={styles.sendIconContainer}>
                        <Image
                            source={icons.moreCircle}
                            resizeMode='contain'
                            style={styles.sendIcon}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        )
    }
    /**
     * render content 
     */
    const renderContent = () => {
        return (
            <View style={styles.contentContainer}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.greyscale900
                }]}>Yoga Body Stretching</Text>
                <View style={styles.featureContainer}>
                    <View style={styles.featureItem}>
                        <Text style={styles.featureItemText}>Beginner</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Image
                            source={icons.time}
                            resizeMode='contain'
                            style={styles.featureItemIcon}
                        />
                        <Text style={styles.featureItemText}>10 minutes</Text>
                    </View>
                    <View style={styles.featureItem}>
                        <Image
                            source={icons.play}
                            resizeMode='contain'
                            style={styles.featureItemIcon}
                        />
                        <Text style={styles.featureItemText}>10 Workouts</Text>
                    </View>
                </View>
                <View style={[styles.separateLine, {
                    backgroundColor: dark ? COLORS.grayscale700 : COLORS.grayscale200,
                }]} />
                <View style={[styles.descriptionContainer, {
                    backgroundColor: dark ? COLORS.dark1 : COLORS.secondaryWhite
                }]}>
                    <SectionHeader
                        title="Workout Activity"
                        subtitle="See All"
                        onPress={() => navigation.navigate("workoutactivitydetails")}
                    />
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
                </View>
            </View>
        )
    }

    return (
        <View style={[styles.area,
        { backgroundColor: dark ? COLORS.dark1 : COLORS.white }]}>
            <StatusBar hidden />
            <AutoSlider images={sliderImages} />
            {renderHeader()}
            <ScrollView showsVerticalScrollIndicator={false}>
                {renderContent()}
            </ScrollView>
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
        </View>
    )
};

const styles = StyleSheet.create({
    area: {
        flex: 1,
        backgroundColor: COLORS.white
    },
    headerContainer: {
        width: SIZES.width - 32,
        flexDirection: "row",
        justifyContent: "space-between",
        position: "absolute",
        top: 32,
        zIndex: 999,
        left: 16,
        right: 16
    },
    backIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.white
    },
    bookmarkIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.white
    },
    sendIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.white
    },
    sendIconContainer: {
        marginLeft: 8
    },
    iconContainer: {
        flexDirection: "row",
        alignItems: "center"
    },
    contentContainer: {
        marginHorizontal: 16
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
    title: {
        fontSize: 26,
        fontFamily: "bold",
        color: COLORS.greyscale900,
        marginVertical: 12
    },
    featureContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        width: SIZES.width - 32,
        marginVertical: 16
    },
    featureItem: {
        width: 112,
        height: 32,
        borderRadius: 32,
        borderWidth: 1.8,
        borderColor: COLORS.primary,
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "row",
    },
    featureItemText: {
        fontSize: 14,
        fontFamily: "semiBold",
        color: COLORS.primary,
        textAlign: "center"
    },
    featureItemIcon: {
        width: 12,
        height: 12,
        tintColor: COLORS.primary,
        marginRight: 8
    },
    separateLine: {
        width: SIZES.width - 32,
        height: 1,
        backgroundColor: COLORS.grayscale200,
    },
    descriptionContainer: {
        backgroundColor: COLORS.secondaryWhite
    }
})

export default WorkoutDetails