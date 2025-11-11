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

const SelectHeight = () => {
    const { navigate } = useNavigation<Nav>();
    const [selectedHeight, setSelectedHeight] = useState(40);
    const { colors, dark } = useTheme();

    const heights = [];
    for (let i = 40; i <= 250; i++) {
        heights.push(i);
    }
    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, {
                    color: dark ? COLORS.white : COLORS.greyscale900
                }]}>What is Your Height?</Text>
                <Text style={[styles.subtitle, {
                    color: dark ? COLORS.grayscale200 : COLORS.black
                }]}>Height in cm. Don't worry. You can always change it later</Text>
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    <Picker
                        selectedValue={selectedHeight}
                        style={{ height: 200, width: 100 }}
                        onValueChange={(itemValue) => setSelectedHeight(itemValue)}
                        itemStyle={{
                            fontSize: 32,
                            fontFamily: "bold",
                            color: dark ? COLORS.white : COLORS.greyscale900
                        }}>
                        {heights.map((height) => (
                            <Picker.Item key={height} label={`${height}`} value={height} />
                        ))}
                    </Picker>
                </ScrollView>
                <Button
                    title="Continue"
                    filled
                    onPress={() => navigate("selectgoals")}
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

export default SelectHeight