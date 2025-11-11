import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SIZES, COLORS } from '../constants';
import { validateInput } from '../utils/actions/formActions';
import { reducer } from '../utils/reducers/formReducers';
import Input from '../components/Input';
import Button from '../components/Button';
import { useTheme } from '../theme/ThemeProvider';
import { router, useLocalSearchParams } from 'expo-router';
import Header from '../components/Header';
import { authService } from '../services';

const initialState = {
    inputValues: {
        code: ''
    },
    inputValidities: {
        code: false
    },
    formIsValid: false
};

const VerifyOtpScreen = () => {
    const [formState, dispatchFormState] = useReducer(reducer, initialState);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { dark } = useTheme();
    const params = useLocalSearchParams();
    const email = Array.isArray(params.email) ? params.email[0] : params.email;

    const colors = {
        background: dark ? COLORS.dark1 : COLORS.white,
        text: dark ? COLORS.white : COLORS.greyscale900,
        tint: dark ? COLORS.white : COLORS.black
    };

    const inputChangedHandler = useCallback(
        (inputId, inputValue) => {
            const result = validateInput(inputId, inputValue);
            dispatchFormState({ inputId, validationResult: result, inputValue });
        },
        [dispatchFormState]
    );

    useEffect(() => {
        if (error) {
            Alert.alert('An error occurred', error);
        }
    }, [error]);

    const verifyCodeHandler = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await authService.verifyResetCode(email, formState.inputValues.code);
            
            if (response.success) {
                // Navigate to reset password screen with email and code
                router.push({
                    pathname: '/reset-password',
                    params: { email, code: formState.inputValues.code }
                });
            } else {
                setError(response.message || 'Failed to verify code');
            }
        } catch (error) {
            console.log('Verify code error:', error);
            setError(error.message || 'An error occurred while verifying the code');
        } finally {
            setIsLoading(false);
        }
    };

    const resendCodeHandler = async () => {
        setIsLoading(true);
        setError('');

        try {
            const response = await authService.forgotPassword(email);
            
            if (response.success) {
                Alert.alert('Success', 'A new verification code has been sent to your email.');
            } else {
                setError(response.message || 'Failed to resend code');
            }
        } catch (error) {
            console.log('Resend code error:', error);
            setError(error.message || 'An error occurred while resending the code');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Header title="Verify Code" />
                <ScrollView contentContainerStyle={styles.center}>
                    <Text style={[styles.title, { color: colors.text }]}>
                        Verify Your Email
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.text }]}>
                        We've sent a 6-digit verification code to{'\n'}
                        <Text style={styles.emailText}>{email}</Text>
                    </Text>
                    
                    <View style={styles.inputContainer}>
                        <Input
                            id="code"
                            onInputChanged={inputChangedHandler}
                            errorText={formState.inputValidities['code']}
                            placeholder="Enter 6-digit code"
                            placeholderTextColor={dark ? COLORS.grayTie : COLORS.black}
                            keyboardType="numeric"
                            maxLength={6}
                            value={formState.inputValues.code}
                        />
                    </View>

                    <Button
                        title="Verify Code"
                        filled
                        style={styles.button}
                        onPress={verifyCodeHandler}
                        isLoading={isLoading}
                    />

                    <View style={styles.resendContainer}>
                        <Text style={[styles.resendText, { color: colors.text }]}>
                            Didn't receive the code?
                        </Text>
                        <TouchableOpacity onPress={resendCodeHandler} disabled={isLoading}>
                            <Text style={styles.resendButton}>Resend Code</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    area: {
        flex: 1
    },
    container: {
        flex: 1,
        padding: 16
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        marginHorizontal: 16
    },
    title: {
        fontSize: 26,
        fontFamily: 'bold',
        textAlign: 'center',
        marginBottom: 12
    },
    subtitle: {
        fontSize: 16,
        fontFamily: 'regular',
        textAlign: 'center',
        marginBottom: 32,
        lineHeight: 24
    },
    emailText: {
        fontFamily: 'semiBold',
        color: COLORS.primary
    },
    inputContainer: {
        marginBottom: 32
    },
    button: {
        marginBottom: 24
    },
    resendContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center'
    },
    resendText: {
        fontSize: 14,
        fontFamily: 'regular'
    },
    resendButton: {
        fontSize: 14,
        fontFamily: 'semiBold',
        color: COLORS.primary,
        marginLeft: 8
    }
});

export default VerifyOtpScreen;
