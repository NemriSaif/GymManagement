import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeProvider';
import { COLORS } from '../constants';

export default function RegisterScreen() {
  const { dark } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: dark ? COLORS.dark1 : COLORS.white }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Register
        </Text>
        <Text style={[styles.subtitle, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          Registration form will be implemented here.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
});
