import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { COLORS } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { ScrollView } from 'react-native-virtualized-view';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { useNavigation } from '@react-navigation/native';

type Nav = {
    navigate: (value: string) => void
}

const ChooseGender = () => {
    const { navigate } = useNavigation<Nav>();
    const [selectedOption, setSelectedOption] = useState("man");
    const { colors, dark } = useTheme();

    const handleSelectOption = (option: any) => {
        setSelectedOption(option);
    };

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.greyscale900
                }]}>Tell Us About Yourself</Text>
                <Text style={[styles.subtitle, {
                    color: dark ? COLORS.grayscale200 : COLORS.black
                }]}>To give you a better experience and results we need to know your gender.</Text>
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    <TouchableOpacity
                        onPress={() => handleSelectOption('man')}>
                        <LinearGradient
                            // Button Linear Gradient
                            colors={selectedOption === 'man' ? [COLORS.primary, COLORS.primary] : ['#BDBDBD', '#BDBDBD']}
                            style={[styles.genderContainer,
                            selectedOption === 'man' && styles.selectedGenderContainer]}>
                            <MaterialCommunityIcons name="gender-male" size={54} color={COLORS.white} />
                            <Text style={styles.genderTitle}>Man</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => handleSelectOption('woman')}>
                        <LinearGradient
                            // Button Linear Gradient
                            colors={selectedOption === 'woman' ? [COLORS.primary, COLORS.primary] : ['#BDBDBD', '#BDBDBD']}
                            style={[styles.genderContainer,
                            selectedOption === 'woman' && styles.selectedGenderContainer]}>
                            <MaterialCommunityIcons name="gender-female" size={54} color={COLORS.white} />
                            <Text style={styles.genderTitle}>Woman</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </ScrollView>
                <Button
                    title="Continue"
                    filled
                    onPress={() => navigate("selectage")}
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
    genderContainer: {
        width: 180,
        height: 180,
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: "#E5E9EF",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        marginVertical: 12
    },
    selectedGenderContainer: {
        width: 180,
        height: 180,
        borderRadius: 9999,
        borderWidth: 1,
        borderColor: COLORS.primary,
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 16,
        marginVertical: 12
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
    }
})

export default ChooseGender