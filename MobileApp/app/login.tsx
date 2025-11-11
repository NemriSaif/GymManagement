import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import Button from '../components/Button';
import Input from '../components/Input';
import { COLORS, SIZES } from '../constants';
import { useTheme } from '../theme/ThemeProvider';
import { validateInput } from '../utils/actions/formActions';
import { reducer } from '../utils/reducers/formReducers';
import { authService } from '../services';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';
import Checkbox from 'expo-checkbox';

const isTestMode = false;

const initialState = {
    inputValues: {
        email: isTestMode ? 'example@gmail.com' : '',
        password: isTestMode ? '**********' : '',
    },
    inputValidities: {
        email: false,
        password: false
    },
    formIsValid: false,
}

const Login = () => {
    const [formState, dispatchFormState] = useReducer(reducer, initialState);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isChecked, setChecked] = useState(false);
    const { colors, dark } = useTheme();
    const { login } = useAuth();

    const inputChangedHandler = useCallback(
        (inputId: string, inputValue: string) => {
            const result = validateInput(inputId, inputValue)
            dispatchFormState({
                inputId,
                validationResult: result,
                inputValue,
            })
        },
        [dispatchFormState]);

    useEffect(() => {
        if (error) {
            Alert.alert('An error occured', error)
        }
    }, [error])

    return (
        <SafeAreaView style={styles.area} edges={['top', 'left', 'right']}>
            <LinearGradient
                colors={dark ? ['#1a1a2e', '#0f0f23'] : ['#667eea', '#764ba2']}
                style={styles.gradient}
            >
                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={styles.keyboardView}
                >
                    <ScrollView 
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Logo/Icon */}
                        <View style={styles.logoContainer}>
                            <View style={styles.iconCircle}>
                                <Ionicons name="barbell" size={48} color={COLORS.white} />
                            </View>
                        </View>

                        {/* Title */}
                        <View style={styles.titleContainer}>
                            <Text style={styles.title}>Welcome Back</Text>
                            <Text style={styles.subtitle}>Sign in to continue</Text>
                        </View>

                        {/* Form Card */}
                        <View style={[styles.formCard, {
                            backgroundColor: dark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(255, 255, 255, 0.95)',
                        }]}>
                            <Input
                                id="email"
                                onInputChanged={inputChangedHandler}
                                errorText={formState.inputValidities['email']}
                                placeholder="Email"
                                placeholderTextColor={dark ? COLORS.grayTie : '#999'}
                                keyboardType="email-address"
                            />
                            <Input
                                onInputChanged={inputChangedHandler}
                                errorText={formState.inputValidities['password']}
                                autoCapitalize="none"
                                id="password"
                                placeholder="Password"
                                placeholderTextColor={dark ? COLORS.grayTie : '#999'}
                                secureTextEntry={true}
                            />
                            
                            <View style={styles.checkBoxContainer}>
                                <View style={styles.rememberMe}>
                                    <Checkbox
                                        style={styles.checkbox}
                                        value={isChecked}
                                        color={isChecked ? COLORS.primary : dark ? COLORS.white : '#999'}
                                        onValueChange={setChecked}
                                    />
                                    <Text style={[styles.privacy, {
                                        color: dark ? COLORS.white : '#555'
                                    }]}>Remember me</Text>
                                </View>
                                
                                <TouchableOpacity
                                    onPress={() => router.push("/forgot-password")}>
                                    <Text style={[styles.forgotText, {
                                        color: dark ? COLORS.white : COLORS.primary
                                    }]}>Forgot?</Text>
                                </TouchableOpacity>
                            </View>

                            <Button
                                title="Sign In"
                                filled
                                onPress={async () => {
                                    if (!formState.formIsValid) {
                                        Alert.alert('Error', 'Please enter valid email and password');
                                        return;
                                    }
                                    
                                    try {
                                        setIsLoading(true);
                                        const response = await authService.login({ 
                                            email: formState.inputValues.email, 
                                            password: formState.inputValues.password 
                                        });
                                        
                                        if (response.success && response.user) {
                                            login(response.user);
                                            console.log(`User logged in as ${response.user.role}: ${response.user.email}`);
                                            router.replace('/(tabs)');
                                        } else {
                                            Alert.alert('Login Failed', response.message || 'Invalid credentials');
                                        }
                                    } catch (error) {
                                        console.error('Login error:', error);
                                        Alert.alert('Error', 'Login failed. Please try again.');
                                    } finally {
                                        setIsLoading(false);
                                    }
                                }}
                                style={styles.button}
                            />
                        </View>
                    </ScrollView>
                </KeyboardAvoidingView>
            </LinearGradient>
        </SafeAreaView>
    )
};

const styles = StyleSheet.create({
    area: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    logoContainer: {
        alignItems: "center",
        marginBottom: 32,
    },
    iconCircle: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    titleContainer: {
        marginBottom: 40,
        alignItems: 'center',
    },
    title: {
        fontSize: 36,
        fontFamily: "bold",
        color: COLORS.white,
        textAlign: 'center',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        fontFamily: "regular",
        color: 'rgba(255, 255, 255, 0.8)',
        textAlign: 'center',
    },
    formCard: {
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 8,
    },
    checkBoxContainer: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginVertical: 16,
        width: "100%",
    },
    rememberMe: {
        flexDirection: "row",
        alignItems: "center",
    },
    checkbox: {
        marginRight: 8,
        height: 20,
        width: 20,
        borderRadius: 4,
    },
    privacy: {
        fontSize: 14,
        fontFamily: "regular",
    },
    forgotText: {
        fontSize: 14,
        fontFamily: "semiBold",
    },
    button: {
        marginTop: 16,
        width: '100%',
        borderRadius: 16,
    },
})

export default Login