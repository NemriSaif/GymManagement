import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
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
        password: '',
        confirmPassword: ''
    },
    inputValidities: {
        password: false,
        confirmPassword: false
    },
    formIsValid: false
};

const ResetPasswordScreen = () => {
    const [formState, dispatchFormState] = useReducer(reducer, initialState);
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { dark } = useTheme();
    const params = useLocalSearchParams();
    const email = Array.isArray(params.email) ? params.email[0] : params.email;
    const code = Array.isArray(params.code) ? params.code[0] : params.code;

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

    const resetPasswordHandler = async () => {
        if (formState.inputValues.password !== formState.inputValues.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        if (formState.inputValues.password.length < 6) {
            setError('Password must be at least 6 characters long');
            return;
        }

        setIsLoading(true);
        setError('');

        try {
            const response = await authService.resetPassword(email, code, formState.inputValues.password);
            
            if (response.success) {
                Alert.alert(
                    'Success', 
                    'Your password has been reset successfully. You can now log in with your new password.',
                    [
                        {
                            text: 'OK',
                            onPress: () => router.push('/login')
                        }
                    ]
                );
            } else {
                setError(response.message || 'Failed to reset password');
            }
        } catch (error) {
            console.log('Reset password error:', error);
            setError(error.message || 'An error occurred while resetting the password');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]} edges={['top', 'left', 'right']}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Header title="Reset Password" />
                <ScrollView contentContainerStyle={styles.center}>
                    <Text style={[styles.title, { color: colors.text }]}>
                        Create New Password
                    </Text>
                    <Text style={[styles.subtitle, { color: colors.text }]}>
                        Your new password must be different from previous passwords.
                    </Text>
                    
                    <View style={styles.inputContainer}>
                        <Input
                            id="password"
                            onInputChanged={inputChangedHandler}
                            errorText={formState.inputValidities['password']}
                            placeholder="New Password"
                            placeholderTextColor={dark ? COLORS.grayTie : COLORS.black}
                            secureTextEntry={true}
                        />
                        
                        <Input
                            id="confirmPassword"
                            onInputChanged={inputChangedHandler}
                            errorText={formState.inputValidities['confirmPassword']}
                            placeholder="Confirm New Password"
                            placeholderTextColor={dark ? COLORS.grayTie : COLORS.black}
                            secureTextEntry={true}
                        />
                    </View>

                    <Button
                        title="Reset Password"
                        filled
                        style={styles.button}
                        onPress={resetPasswordHandler}
                        isLoading={isLoading}
                    />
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
        lineHeight: 24,
        opacity: 0.8
    },
    inputContainer: {
        marginBottom: 32
    },
    button: {
        marginBottom: 24
    }
});

export default ResetPasswordScreen;
