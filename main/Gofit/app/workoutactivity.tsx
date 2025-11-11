import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { COLORS, SIZES, icons, images } from '../constants';
import { CountdownCircleTimer } from 'react-native-countdown-circle-timer';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeProvider';
import { NavigationProp, useNavigation } from '@react-navigation/native';

// use expo-av library to implement the video
// replace the preview demo image
// https://docs.expo.dev/versions/latest/sdk/video

const WorkoutActivity = () => {
    const navigation = useNavigation<NavigationProp<any>>();
    const [duration, setDuration] = useState(9);
    const [isPlaying, setIsPlaying] = useState(true);
    const { colors, dark } = useTheme();

    return (
        <View style={[styles.container, {
            backgroundColor: colors.background
        }]}>
            <Image
                source={images.mainImage1}
                resizeMode='cover'
                style={styles.mainImage}
            />
            <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}>
                <Image
                    source={icons.back}
                    resizeMode='contain'
                    style={styles.backIcon}
                />
            </TouchableOpacity>
            <View style={styles.viewContainer}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.greyscale900
                }]}>Side Plank</Text>
                <CountdownCircleTimer
                    isPlaying={isPlaying}
                    duration={duration}
                    strokeWidth={18}
                    colors={['#6842FF', '#6842FF', '#6842FF', '#6842FF']}
                    colorsTime={[7, 5, 2, 0]}>
                    {({ remainingTime }) =>
                        <Text style={[styles.time, {
                            color: dark ? COLORS.white : COLORS.greyscale900
                        }]}>
                            {remainingTime}
                        </Text>}
                </CountdownCircleTimer>
                <TouchableOpacity
                    onPress={() => setIsPlaying(!isPlaying)}
                    style={styles.playBtn}>
                    <Text style={styles.playBtnText}>{isPlaying ? "PAUSE" : "RESUME"}</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.bottomContainer}>
                <TouchableOpacity style={[styles.bottomBtn, {
                    backgroundColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                    borderColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                }]}>
                    <Ionicons name="arrow-back" size={20} color={dark ? COLORS.white : COLORS.primary} />
                    <Text style={[styles.bottomBtnText, {
                        color: dark ? COLORS.white : COLORS.primary
                    }]}>Previous</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={() => navigation.navigate("workoutactivityrest")}
                    style={[styles.bottomBtn, {
                        backgroundColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                        borderColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                    }]}>
                    <Text style={[styles.bottomBtnText, {
                        color: dark ? COLORS.white : COLORS.primary
                    }]}>Skip</Text>
                    <Ionicons name="arrow-forward-sharp" size={20} color={dark ? COLORS.white : COLORS.primary} />
                </TouchableOpacity>
            </View>
        </View>
    )
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.white
    },
    mainImage: {
        width: SIZES.width,
        height: SIZES.width
    },
    backButton: {
        position: 'absolute',
        top: 32,
        left: 16,
    },
    backIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.white
    },
    title: {
        fontSize: 24,
        color: COLORS.greyscale900,
        fontFamily: 'bold',
        textAlign: 'center',
        marginVertical: 22
    },
    viewContainer: {
        alignItems: 'center',
    },
    time: {
        fontFamily: 'bold',
        fontSize: 32,
        color: COLORS.greyscale900,
        textAlign: 'center',
        marginVertical: 12
    },
    playBtn: {
        width: 112,
        height: 42,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.primary,
        marginVertical: 22
    },
    playBtnText: {
        fontFamily: 'bold',
        fontSize: 16,
        color: COLORS.white,
        textAlign: 'center'
    },
    bottomContainer: {
        position: 'absolute',
        bottom: 32,
        left: 16,
        right: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    bottomBtn: {
        width: (SIZES.width - 48) / 2,
        height: 42,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: COLORS.tansparentPrimary,
        flexDirection: "row",
    },
    bottomBtnText: {
        fontFamily: 'bold',
        fontSize: 16,
        color: COLORS.primary,
        textAlign: 'center',
        marginHorizontal: 6
    },
    arrowIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.primary
    }
})


export default WorkoutActivity