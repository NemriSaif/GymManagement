import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-virtualized-view';
import Button from '../components/Button';
import { Ionicons, Feather } from '@expo/vector-icons';
import { COLORS } from '../constants';
import { useTheme } from '../theme/ThemeProvider';
import { useNavigation } from 'expo-router';

interface SelectGoalsProps {
    navigation: {
        navigate: (screen: string) => void;
    };
}

type Nav = {
    navigate: (value: string) => void
}

const SelectGoals: React.FC<SelectGoalsProps> = () => {
    const { navigate } = useNavigation<Nav>();
    const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
    const { colors, dark } = useTheme();

    const handleSelectOption = (option: string) => {
        const updatedSelection = selectedOptions.includes(option)
            ? selectedOptions.filter((item) => item !== option)
            : [...selectedOptions, option];

        setSelectedOptions(updatedSelection);
    };

    const isOptionSelected = (option: string) => selectedOptions.includes(option);

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <Text style={[styles.title, {
                color: dark ? COLORS.white : COLORS.greyscale900
            }]}>What are Your Goals?</Text>
            <Text style={[styles.subtitle, {
                color: dark ? COLORS.grayscale200 : COLORS.black
            }]}>You can choose more than one. Don't worry. You can always change it.</Text>
            <ScrollView contentContainerStyle={styles.contentContainer}>
                {['Get Fit', 'Gain Weight', 'Lose Weight', 'Building Muscles', 'Improving Endurance', 'Others'].map((option) => (
                    <TouchableOpacity
                        key={option}
                        onPress={() => handleSelectOption(option)}
                        style={[
                            styles.activityContainer,
                            isOptionSelected(option) && styles.selectedActivityContainer,
                        ]}>
                        <View style={styles.activityLeft}>
                            <Text style={[styles.activityTitle, {
                                color: dark ? "#DAE0E8" : COLORS.greyscale900
                            }]}>{option}</Text>
                        </View>
                        <View>
                            {isOptionSelected(option) ? (
                                <Ionicons
                                    name="checkmark-circle-sharp"
                                    size={24}
                                    color={isOptionSelected(option) ? COLORS.primary : "#DAE0E8"}
                                />
                            ) : (
                                <Feather
                                    name='circle'
                                    size={19.25}
                                    color={isOptionSelected(option) ? COLORS.primary : "#DAE0E8"}
                                />
                            )}
                        </View>
                    </TouchableOpacity>
                ))}
            </ScrollView>
            <Button
                title="Continue"
                filled
                onPress={() => navigate("selectlevel")}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        padding: 16,
    },
    title: {
        fontSize: 26,
        fontFamily: 'bold',
        color: '#000',
        marginVertical: 16,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 14,
        color: '#000',
        textAlign: 'center',
        paddingHorizontal: 16,
        fontFamily: "regular",
    },
    contentContainer: {
        alignItems: 'center',
        marginVertical: 32,
    },
    activityContainer: {
        width: '100%',
        height: 64,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E9EF',
        flexDirection: 'row',
        paddingHorizontal: 12,
        marginVertical: 8,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    selectedActivityContainer: {
        borderColor: COLORS.primary,
        paddingHorizontal: 16,
        marginVertical: 12,
    },
    activityLeft: {
        flexDirection: 'row',
        marginRight: 22,
        alignItems: 'center',
    },
    activityTitle: {
        fontSize: 15.4,
        fontWeight: '500',
        color: '#000',
        marginLeft: 12,
        fontFamily: 'regular',
    },
});

export default SelectGoals;
