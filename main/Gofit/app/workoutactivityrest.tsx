import { View, Text, StyleSheet, Image } from 'react-native';
import React from 'react';
import { COLORS, SIZES, images } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../components/Header';
import { ScrollView } from "react-native-virtualized-view";
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { NavigationProp, useNavigation } from '@react-navigation/native';

// use expo-av library to implement the video
// replace the preview demo image
// https://docs.expo.dev/versions/latest/sdk/video/
const WorkoutActivityRest = () => {
    const { dark, colors } = useTheme();
    const navigation = useNavigation<NavigationProp<any>>();

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Header title="" />
                <ScrollView showsVerticalScrollIndicator={false}>
                    <View style={styles.activityContainer}>
                        <Text style={styles.title}>TAKE A REST</Text>
                        <Text style={[styles.subtitle, {
                            color: dark ? COLORS.white : COLORS.greyscale900
                        }]}>00:08</Text>
                    </View>
                    <View style={[styles.separateLine, {
                        backgroundColor: dark ? COLORS.grayscale700 : COLORS.greyscale900
                    }]} />
                    <View style={{ marginVertical: 12 }}>
                        <Text style={[styles.workoutTitle, {
                            color: dark ? COLORS.grayscale200 : COLORS.grayscale700,
                        }]}>Next Movement (2/10)</Text>
                        <Text style={[styles.workoutSubtitle, {
                            color: dark ? COLORS.white : COLORS.greyscale900,
                        }]}>One Leg Downward</Text>
                    </View>
                    <View style={styles.videoContainer}>
                        <Image
                            source={images.mainImage2}
                            resizeMode='cover'
                            style={styles.mainImage}
                        />
                        <View style={styles.playBtnContainer}>
                            <Ionicons name="play-circle" size={24} color={COLORS.white} />
                        </View>
                    </View>
                </ScrollView>
            </View>
            <View style={[styles.bookBottomContainer, {
                backgroundColor: dark ? COLORS.dark1 : COLORS.white,
                borderTopColor: dark ? COLORS.dark1 : COLORS.white,
            }]}>
                <Button
                    title="Skip Rest"
                    filled
                    style={styles.bookingBtn}
                    onPress={() => navigation.navigate("workoutactivitycompleted")}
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
    activityContainer: {
        alignItems: 'center',
        marginVertical: 22
    },
    title: {
        fontFamily: 'bold',
        fontSize: 26,
        color: COLORS.primary,
        textAlign: 'center',
    },
    subtitle: {
        fontFamily: 'bold',
        fontSize: 26,
        color: COLORS.greyscale900,
        textAlign: 'center',
        marginTop: 12
    },
    separateLine: {
        height: 1,
        width: SIZES.width - 32,
        backgroundColor: COLORS.grayscale200
    },
    workoutTitle: {
        fontFamily: 'regular',
        fontSize: 16,
        color: COLORS.grayscale700,
        marginVertical: 12
    },
    workoutSubtitle: {
        fontFamily: 'bold',
        fontSize: 20,
        color: COLORS.greyscale900,
    },
    videoContainer: {
        width: SIZES.width - 32,
        height: SIZES.width - 32,
        borderRadius: 32,
        marginVertical: 22,
        alignItems: 'center',
        justifyContent: "center",
    },
    mainImage: {
        width: SIZES.width - 32,
        height: SIZES.width - 32,
        borderRadius: 32,
        position: 'absolute',
    },
    playBtnContainer: {
        width: 48,
        height: 48,
        borderRadius: 999,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.primary,
    },
    playBtnContainer2: {
        height: 20,
        width: 20,
        borderRadius: 999,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: COLORS.white,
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

export default WorkoutActivityRest