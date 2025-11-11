import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { COLORS, SIZES } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-virtualized-view';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { useNavigation } from 'expo-router';

type Nav = {
    navigate: (value: string) => void
}

const SelectLevel = () => {
    const { navigate } = useNavigation<Nav>();
    const [selectedOption, setSelectedOption] = useState(null);
    const { colors, dark } = useTheme();

    const handleSelectOption = (option: any) => {
        setSelectedOption(option);
    };

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.black
                }]}>Physical Activity Level?</Text>
                <Text style={[styles.subtitle, {
                    color: dark ? COLORS.grayscale200 : COLORS.black
                }]}>Choose your regular activity level. This will help us personalize plans for you.</Text>
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    <TouchableOpacity
                        onPress={() => handleSelectOption('Beginner')}
                        style={[styles.levelContainer,
                        selectedOption === 'Beginner' && styles.selectedlevelContainer]}>
                        <Text style={[styles.levelTitle, {
                            color: dark ? COLORS.white : COLORS.black,
                        }]}>Beginner</Text>
                        <Text style={[styles.levelSubtitle, {
                            color: dark ? COLORS.grayscale200 : COLORS.black,
                        }]}>I want to start training</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleSelectOption('Irregular training')}
                        style={[styles.levelContainer,
                        selectedOption === 'Irregular training' && styles.selectedlevelContainer]}>
                        <Text style={[styles.levelTitle, {
                            color: dark ? COLORS.white : COLORS.black,
                        }]}>Irregular training</Text>
                        <Text style={[styles.levelSubtitle, {
                            color: dark ? COLORS.grayscale200 : COLORS.black,
                        }]}>I train 1-2 times a week</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleSelectOption('Medium')}
                        style={[styles.levelContainer,
                        selectedOption === 'Medium' && styles.selectedlevelContainer]}>
                        <Text style={[styles.levelTitle, {
                            color: dark ? COLORS.white : COLORS.black,
                        }]}>Medium</Text>
                        <Text style={[styles.levelSubtitle, {
                            color: dark ? COLORS.grayscale200 : COLORS.black,
                        }]}>I train 3-5 times a week</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleSelectOption('Advanced')}
                        style={[styles.levelContainer,
                        selectedOption === 'Advanced' && styles.selectedlevelContainer]}>
                        <Text style={[styles.levelTitle, {
                            color: dark ? COLORS.white : COLORS.black,
                        }]}>Advanced</Text>
                        <Text style={[styles.levelSubtitle, {
                            color: dark ? COLORS.grayscale200 : COLORS.black,
                        }]}>I train more than 5 times a week</Text>
                    </TouchableOpacity>
                </ScrollView>
                <Button
                    title="Continue"
                    filled
                    onPress={() => navigate("createnewpin")}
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
    title: {
        fontSize: 26,
        fontFamily: "bold",
        color: COLORS.black,
        marginVertical: 16,
        textAlign: "center"
    },
    subtitle: {
        fontSize: 14,
        fontFamily: "regular",
        color: COLORS.black,
        textAlign: "center",
        paddingHorizontal: 16
    },
    contentContainer: {
        alignItems: 'center',
        marginVertical: 32,
        flex: 1,
        justifyContent: "center",
    },
    genderTitle: {
        fontSize: 24,
        fontFamily: "bold",
        color: COLORS.white,
        textAlign: "center",
        marginTop: 12,
    },
    levelTitle: {
        fontSize: 16,
        fontFamily: "semiBold",
        color: COLORS.black,
        marginBottom: 6
    },
    levelSubtitle: {
        fontSize: 13,
        fontFamily: "regular",
        color: COLORS.black,
    },
    levelContainer: {
        width: SIZES.width - 32,
        height: 84,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#E5E9EF",
        flexDirection: "column",
        paddingHorizontal: 16,
        marginVertical: 12,
        justifyContent: "center"
    },
    selectedlevelContainer: {
        width: SIZES.width - 32,
        height: 84,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.primary,
        flexDirection: "column",
        justifyContent: "center",
        paddingHorizontal: 16,
        marginVertical: 12
    },
})

export default SelectLevel