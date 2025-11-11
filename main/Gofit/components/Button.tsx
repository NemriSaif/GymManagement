import React, { FC } from 'react';
import {
    Text,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    TouchableOpacityProps,
    TextStyle,
    ViewStyle,
} from 'react-native';
import { COLORS, SIZES } from '../constants';

interface ButtonProps extends TouchableOpacityProps {
    title: string;
    color?: string;
    textColor?: string;
    filled?: boolean;
    isLoading?: boolean;
    style?: ViewStyle;
}

const Button: FC<ButtonProps> = ({
    title,
    color,
    textColor,
    filled = false,
    isLoading = false,
    style,
    onPress,
    ...props
}) => {
    const filledBgColor = color || COLORS.primary;
    const outlinedBgColor = COLORS.white;
    const bgColor = filled ? filledBgColor : outlinedBgColor;
    const buttonTextColor = filled ? COLORS.white : textColor || COLORS.primary;

    return (
        <TouchableOpacity
            style={[styles.btn, { backgroundColor: bgColor }, style]}
            onPress={onPress}
            {...props}
        >
            {isLoading ? (
                <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
                <Text style={[styles.text, { color: buttonTextColor }]}>
                    {title}
                </Text>
            )}
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    btn: {
        paddingHorizontal: SIZES.padding,
        paddingVertical: SIZES.padding,
        borderColor: COLORS.primary,
        borderWidth: 1,
        borderRadius: 25,
        alignItems: 'center',
        justifyContent: 'center',
        height: 52,
    } as ViewStyle,
    text: {
        fontSize: 18,
        fontFamily: 'semiBold',
    } as TextStyle,
});

export default Button;
