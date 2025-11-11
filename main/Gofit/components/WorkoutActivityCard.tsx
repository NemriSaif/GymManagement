import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageSourcePropType, GestureResponderEvent } from 'react-native';
import { COLORS, SIZES } from '../constants';
import { useTheme } from '../theme/ThemeProvider';

interface WorkoutActivityCardProps {
    image: ImageSourcePropType;
    name: string;
    duration: number;
    onPress: (event: GestureResponderEvent) => void;
}

const WorkoutActivityCard: React.FC<WorkoutActivityCardProps> = ({ image, name, duration, onPress }) => {
    const { dark } = useTheme();

    return (
        <TouchableOpacity
            onPress={onPress}
            style={[
                styles.container,
                { backgroundColor: dark ? COLORS.dark2 : COLORS.white }
            ]}>
            <Image
                source={image}
                resizeMode="cover"
                style={styles.image}
            />
            <View>
                <Text style={[
                    styles.name,
                    { color: dark ? COLORS.white : COLORS.greyscale900 }
                ]}>
                    {name}
                </Text>
                <Text style={styles.duration}>{duration} seconds</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        width: SIZES.width - 32,
        backgroundColor: COLORS.white,
        height: 112,
        borderRadius: 32,
        flexDirection: 'row',
        marginBottom: 12,
        alignItems: 'center',
    },
    image: {
        width: 112,
        height: 112,
        borderTopLeftRadius: 32,
        borderBottomLeftRadius: 32,
        marginRight: 12,
    },
    name: {
        fontSize: 22,
        fontFamily: 'bold',
        color: COLORS.greyscale900,
        marginVertical: 6,
    },
    duration: {
        fontSize: 14,
        fontFamily: 'regular',
        color: COLORS.grayscale400,
        marginVertical: 6,
    },
});

export default WorkoutActivityCard;
