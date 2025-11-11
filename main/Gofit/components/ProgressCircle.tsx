import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Circle, G, Svg, Text as SvgText } from 'react-native-svg';
import { COLORS } from '../constants';
import { useTheme } from '../theme/ThemeProvider';

interface ProgressCircleProps {
    progress: number;
    goal: number;
    primaryColor: string;
    name: string;
}

const ProgressCircle: React.FC<ProgressCircleProps> = ({ progress, goal, primaryColor, name }) => {
    const { colors, dark } = useTheme();
    const percentage = (progress / goal) * 100;

    // Calculate the coordinates for the text inside the circle
    const textX = 50;
    const textY = 50;

    // Calculate the radius of the circle
    const radius = 40;

    // Calculate the circumference of the circle
    const circumference = 2 * Math.PI * radius;

    // Calculate the length of the progress arc
    const progressLength = (percentage / 100) * circumference;

    return (
        <View style={styles.container}>
            <Svg width="100" height="100">
                {/* Background Circle */}
                <Circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="#ccc"
                    strokeWidth="8"
                    fill="none"
                />
                {/* Progress Arc */}
                <Circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke={primaryColor}
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${progressLength}, ${circumference}`}
                    strokeLinecap="round"
                    transform={`rotate(-90, 50, 50)`}
                />
                {/* Progress Text */}
                <G x={textX} y={textY}>
                    <SvgText
                        fontSize="16"
                        fontWeight={600}
                        fill={dark ? COLORS.white : COLORS.black}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                    >
                        {progress}
                    </SvgText>
                </G>
                {/* "cal" Text */}
                <G x={textX} y={textY + 15}>
                    <SvgText
                        fontSize="12"
                        fill={dark ? COLORS.grayscale200 : "gray"}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                    >
                        {name}
                    </SvgText>
                </G>
            </Svg>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
    },
    goalText: {
        marginTop: 5,
        fontSize: 16,
        color: 'gray',
    },
});

export default ProgressCircle;
