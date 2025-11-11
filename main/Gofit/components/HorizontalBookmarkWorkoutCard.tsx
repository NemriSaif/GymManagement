import { View, Text, ImageBackground, StyleSheet, TouchableOpacity, Image, ImageSourcePropType } from 'react-native';
import React from 'react';
import { COLORS, SIZES, icons } from '../constants';
import { LinearGradient } from 'expo-linear-gradient';

interface HorizontalBookmarkWorkoutCardProps {
  name: string;
  image: string; // Correct type for image source
  level: string;
  duration: number; // Assuming duration is in minutes
  onPress: () => void; // Function to handle press events
}

const HorizontalBookmarkWorkoutCard: React.FC<HorizontalBookmarkWorkoutCardProps> = ({
  name,
  image,
  level,
  duration,
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <ImageBackground source={image as ImageSourcePropType} style={styles.image}>
        <LinearGradient
          // Background linear gradient
          style={styles.background}
          colors={['transparent', 'rgba(0,0,0,0.9)']}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.levelContainer}>
            <Text style={styles.subtitle}>
              {duration} minutes | {level}
            </Text>
            <TouchableOpacity onPress={onPress}>
              <Image
                source={icons.bookmark}
                resizeMode='contain'
                style={styles.icon}
              />
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  image: {
    width: SIZES.width - 32,
    height: 164,
    borderRadius: SIZES.padding * 3,
    marginVertical: 6,
    marginRight: 12,
    overflow: 'hidden',
  },
  background: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 22,
  },
  name: {
    fontSize: 20,
    color: COLORS.white,
    fontFamily: 'bold',
    marginBottom: 12,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.white,
    fontFamily: 'medium',
  },
  icon: {
    height: 24,
    width: 24,
    tintColor: COLORS.white,
  },
});

export default HorizontalBookmarkWorkoutCard;
