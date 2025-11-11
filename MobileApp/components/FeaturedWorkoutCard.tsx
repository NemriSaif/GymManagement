import { View, Text, ImageBackground, StyleSheet, TouchableOpacity, Image, ImageSourcePropType } from 'react-native';
import React, { useState } from 'react';
import { COLORS, SIZES, icons } from '../constants';
import { LinearGradient } from 'expo-linear-gradient';

interface FeaturedWorkoutCardProps {
  name: string;
  image: ImageSourcePropType;
  level: string;
  duration: number;
  onPress: () => void;
}

const FeaturedWorkoutCard: React.FC<FeaturedWorkoutCardProps> = ({ name, image, level, duration, onPress }) => {
  const [isFavourite, setIsFavourite] = useState(false);

  return (
    <TouchableOpacity onPress={onPress}>
      <ImageBackground source={image} style={styles.image}>
        <LinearGradient
          // Background linear gradient
          style={styles.background}
          colors={['transparent', 'rgba(0,0,0,0.8)']}
        >
          <Text style={styles.name}>{name}</Text>
          <View style={styles.levelContainer}>
            <Text style={styles.subtitle}>
              {duration} minutes | {level}
            </Text>
            <TouchableOpacity onPress={() => setIsFavourite(!isFavourite)}>
              <Image
                source={isFavourite ? icons.bookmark : icons.bookmarkOutline}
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
    width: SIZES.width * 0.7,
    height: SIZES.width * 0.7,
    borderRadius: SIZES.padding2 * 3,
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

export default FeaturedWorkoutCard;
