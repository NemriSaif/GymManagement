import { View, Text, ImageBackground, StyleSheet, TouchableOpacity, Image } from 'react-native';
import React from 'react';
import { COLORS, SIZES, icons } from '../constants';
import { LinearGradient } from 'expo-linear-gradient';

interface VerticalWorkoutCardProps {
  name: string;
  image: any; // Replace with the correct type if you know the structure of the image source
  level: string;
  duration: number;
  onPress: () => void;
}

const VerticalWorkoutCard: React.FC<VerticalWorkoutCardProps> = ({
  name,
  image,
  level,
  duration,
  onPress,
}) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <ImageBackground source={image} style={styles.image}>
        <LinearGradient
          // Background linear gradient
          style={styles.background}
          colors={['transparent', 'rgba(0,0,0,0.8)']}>
          <Text style={styles.name}>{name}</Text>
          <View style={styles.levelContainer}>
            <Text style={styles.subtitle}>
              {duration} mins | {level}
            </Text>
            <TouchableOpacity onPress={onPress}>
              <Image
                source={icons.bookmark}
                resizeMode="contain"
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
    width: (SIZES.width - 32) / 2 - 12,
    height: (SIZES.width - 32) / 2 - 12,
    borderRadius: SIZES.padding2 * 2,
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
    fontSize: 16,
    color: COLORS.white,
    fontFamily: 'bold',
    marginBottom: 6,
  },
  levelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: {
    fontSize: 10,
    color: COLORS.white,
    fontFamily: 'medium',
  },
  icon: {
    height: 20,
    width: 20,
    tintColor: COLORS.white,
  },
});

export default VerticalWorkoutCard;
