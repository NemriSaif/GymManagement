import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import React from 'react';
import { COLORS, SIZES, images } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { NavigationProp, useNavigation } from '@react-navigation/native';

const WorkoutActivityCompleted = () => {
    const { colors, dark } = useTheme();
    const navigation = useNavigation<NavigationProp<any>>();

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <ScrollView
                showsVerticalScrollIndicator={false}
                style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.contentContainer}>
                    <Image
                        source={images.trophy1}
                        resizeMode='contain'
                        style={styles.trophyIcon}
                    />
                    <Text style={styles.title}>
                        Congratulations!
                    </Text>
                    <Text style={[styles.subtitle, {
                        color: dark ? COLORS.white : COLORS.greyScale800
                    }]}>
                        You have completed the workout!
                    </Text>
                    <View style={[styles.separateLine, {
                        backgroundColor: dark ? COLORS.grayscale700 : COLORS.grayscale200,
                    }]} />
                    <View style={styles.featureContainer}>
                        <View style={styles.featureItemView}>
                            <Text style={[styles.featureItemTitle, {
                                color: dark ? COLORS.white : COLORS.greyscale900,
                            }]}>10</Text>
                            <Text style={[styles.featureItemText, {
                                color: dark ? COLORS.grayscale200 : COLORS.greyScale800
                            }]}>Workout</Text>
                        </View>
                        <View style={styles.featureItemView}>
                            <Text style={[styles.featureItemTitle, {
                                color: dark ? COLORS.white : COLORS.greyscale900,
                            }]}>340</Text>
                            <Text style={[styles.featureItemText, {
                                color: dark ? COLORS.grayscale200 : COLORS.greyScale800
                            }]}>Cal</Text>
                        </View>
                        <View style={[styles.featureItemView, {
                            borderRightWidth: 0
                        }]}>
                            <Text style={[styles.featureItemTitle, {
                                color: dark ? COLORS.white : COLORS.greyscale900,
                            }]}>10:00</Text>
                            <Text style={[styles.featureItemText, {
                                color: dark ? COLORS.grayscale200 : COLORS.greyScale800
                            }]}>Minutes</Text>
                        </View>
                    </View>
                    <View style={styles.buttonContainer}>
                        <Button
                            title="Next to Another Workout"
                            style={styles.button}
                            filled
                        />
                        <Button
                            title="Home"
                            style={{
                                backgroundColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                                borderRadius: 32,
                                borderColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                                marginTop: 12
                            }}
                            textColor={dark ? COLORS.white : COLORS.primary}
                            onPress={() => navigation.navigate("(tabs)")}
                        />
                    </View>
                </View>
            </ScrollView>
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
        alignItems: "center",
        marginVertical: 22
    },
    trophyIcon: {
        width: SIZES.width * 0.9,
        height: SIZES.width * 0.9,
    },
    title: {
        fontSize: 24,
        fontFamily: "bold",
        color: COLORS.primary,
        textAlign: "center",
    },
    subtitle: {
        fontSize: 16,
        fontFamily: "medium",
        color: COLORS.greyScale800,
        marginVertical: 16,
        textAlign: "center",
    },
    separateLine: {
        width: SIZES.width - 32,
        height: 1,
        backgroundColor: COLORS.grayscale200,
        marginTop: 12
    },
    featureContainer: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginVertical: 22
    },
    featureItemView: {
        flexDirection: "column",
        width: (SIZES.width - 32) / 3,
        borderRightColor: COLORS.grayscale200,
        borderRightWidth: 1
    },
    featureItemTitle: {
        fontSize: 26,
        fontFamily: "bold",
        color: COLORS.greyscale900,
        textAlign: "center",
    },
    featureItemText: {
        fontSize: 16,
        fontFamily: "medium",
        color: COLORS.greyScale800,
        textAlign: "center",
    },
    button: {
        width: SIZES.width - 32
    },
    buttonContainer: {
        marginVertical: 22
    },
    homeBtn: {
        width: SIZES.width - 32,
        borderRadius: 32,
        backgroundColor: COLORS.tansparentPrimary,
        borderColor: COLORS.tansparentPrimary,
        marginVertical: 12
    }
})

export default WorkoutActivityCompleted