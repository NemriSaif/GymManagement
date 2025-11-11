import React, { FC } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ViewStyle, TextStyle, ImageStyle } from 'react-native';
import { SIZES, COLORS, icons } from '../constants';
import { useRouter } from 'expo-router';
import { useTheme } from '../theme/ThemeProvider';

interface HeaderProps {
  title: string;
}

const Header: FC<HeaderProps> = ({ title }) => {
  const router = useRouter();
  const { colors, dark } = useTheme();

  return (
    <View style={[
      styles.container, 
      { 
        backgroundColor: dark ? COLORS.dark1 : COLORS.white,
        borderBottomColor: dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
      }
    ]}>
      <TouchableOpacity 
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <Image
          source={icons.back}
          resizeMode="contain"
          style={[styles.backIcon, { tintColor: colors.text }]}
        />
      </TouchableOpacity>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  } as ViewStyle,
  backButton: {
    padding: 4,
    marginRight: 12,
  } as ViewStyle,
  backIcon: {
    width: 24,
    height: 24,
  } as ImageStyle,
  title: {
    fontSize: 20,
    fontFamily: 'bold',
    color: COLORS.black,
  } as TextStyle,
});

export default Header;
