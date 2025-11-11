import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import React, { useState } from 'react';
import { COLORS, SIZES, icons } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { CountdownCircleTimer } from 'react-native-countdown-circle-timer';
import { NavigationProp, useNavigation } from '@react-navigation/native';

const WorkoutStart = () => {
    const navigation = useNavigation<NavigationProp<any>>();
    const [startNow, setStartNow] = useState(false);
    const [isPlaying, setIsPlaying] = useState(true);
    const [duration, setDuration] = useState(9);
    const { dark, colors } = useTheme();

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <TouchableOpacity
                    style={styles.backIconContainer}
                    onPress={() => navigation.goBack()}>
                    <Image
                        source={icons.back}
                        resizeMode='contain'
                        style={[styles.backIcon, {
                            tintColor: dark ? COLORS.white : COLORS.black
                        }]}
                    />
                </TouchableOpacity>
                <View style={styles.viewContainer}>
                    <Text style={styles.title}>{startNow ? "Start Now!" : "Get Ready!"}</Text>
                    <CountdownCircleTimer
                        isPlaying={isPlaying}
                        duration={duration}
                        strokeWidth={20}
                        size={200}
                        colors={['#6842FF', '#6842FF', '#6842FF', '#6842FF']}
                        colorsTime={[7, 5, 2, 0]}
                        onComplete={() => {
                            // do your stuff here
                            setStartNow(true);
                            return { shouldRepeat: false, delay: 0.5, }
                        }}>
                        {({ remainingTime }) =>
                            <Text style={[styles.time, {
                                color: dark ? COLORS.white : COLORS.greyscale900
                            }]}>
                                {remainingTime}
                            </Text>}
                    </CountdownCircleTimer>
                </View>
            </View>
            <View style={[styles.bookBottomContainer, {
                backgroundColor: dark ? COLORS.dark1 : COLORS.white,
                borderTopColor: dark ? COLORS.dark1 : COLORS.white
            }]}>
                <Button
                    title="START"
                    filled
                    style={styles.bookingBtn}
                    onPress={() => navigation.navigate("workoutactivity")}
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
        padding: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    backIconContainer: {
        position: 'absolute',
        top: 0,
        left: 16,
    },
    backIcon: {
        width: 24,
        height: 24,
        tintColor: COLORS.black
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
    viewContainer: {
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontFamily: "bold",
        color: COLORS.primary,
        marginBottom: 22
    },
    time: {
        fontSize: 36,
        fontFamily: "bold"
    }
})

export default WorkoutStart