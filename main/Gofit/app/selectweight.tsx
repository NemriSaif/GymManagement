import { View, Text, StyleSheet } from 'react-native';
import React, { useState } from 'react';
import { COLORS } from '../constants';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-virtualized-view';
import Button from '../components/Button';
import { Picker } from '@react-native-picker/picker';
import { useTheme } from '../theme/ThemeProvider';
import { useNavigation } from 'expo-router';

type Nav = {
    navigate: (value: string) => void
}

const SelectWeight = () => {
    const { navigate } = useNavigation<Nav>();
    const [selectedWeight, setSelectedWeight] = useState(18);
    const { colors, dark } = useTheme();

    const weights = [];
    for (let i = 40; i <= 250; i++) {
        weights.push(i);
    }

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.greyscale900
                }]}>What is Your Weight?</Text>
                <Text style={[styles.subtitle, {
                    color: dark ? COLORS.grayscale200 : COLORS.black
                }]}>Weight in kg. Don't worry. You can always change it later</Text>
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    <Picker
                        selectedValue={selectedWeight}
                        style={{ height: 200, width: 100 }}
                        onValueChange={(itemValue) => setSelectedWeight(itemValue)}
                        itemStyle={{
                            fontSize: 32,
                            fontFamily: "bold",
                            color: dark ? COLORS.white : COLORS.greyscale900
                        }}>
                        {weights.map((weight) => (
                            <Picker.Item key={weight} label={`${weight}`} value={weight} />
                        ))}
                    </Picker>
                </ScrollView>
                <Button
                    title="Continue"
                    filled
                    onPress={() => navigate("selectheight")}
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

export default SelectWeight