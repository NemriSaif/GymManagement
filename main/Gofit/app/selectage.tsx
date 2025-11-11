import { View, Text, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { COLORS } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-virtualized-view';
import Button from '../components/Button';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../theme/ThemeProvider';
import { useNavigation } from '@react-navigation/native';

type Nav = {
    navigate: (value: string) => void
}

const SelectAge = () => {
    const { navigate } = useNavigation<Nav>();
    const [selectedAge, setSelectedAge] = useState(18);
    const { colors, dark } = useTheme();

    const ages = [];
    for (let i = 15; i <= 100; i++) {
        ages.push(i);
    }

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.greyscale900
                }]}>How Old Are You?</Text>
                <Text style={[styles.subtitle, {
                    color: dark ? COLORS.grayscale200 : COLORS.black
                }]}>Age in years. This will help us personalize an exercise program plan that suits you.</Text>
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    <Picker
                        selectedValue={selectedAge}
                        style={{ height: 200, width: 100 }}
                        onValueChange={(itemValue) => setSelectedAge(itemValue)}
                        itemStyle={{
                            fontSize: 32,
                            fontFamily: "bold",
                            color: dark ? COLORS.white : COLORS.greyscale900
                        }}>
                        {ages.map((age) => (
                            <Picker.Item key={age} label={`${age}`} value={age} />
                        ))}
                    </Picker>
                </ScrollView>
                <Button
                    title="Continue"
                    filled
                    onPress={() => navigate("selectweight")}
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
    }
})

export default SelectAge