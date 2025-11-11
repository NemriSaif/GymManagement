import { COLORS, images, SIZES } from '@/constants';
import { useTheme } from '@/theme/ThemeProvider';
import { NavigationProp } from '@react-navigation/native';
import { useNavigation } from 'expo-router';
import React, { useRef, useState } from 'react';
import { FlatList, Image, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Slide {
    id: string;
    image: any;
    darkImage: any;
    title: string;
    subtitle: string;
}

const slides: Slide[] = [
    {
        id: '1',
        image: images.carousel1,
        darkImage: images.carousel1,
        title: 'Find the right workout for what you need',
        subtitle: '',
    },
    {
        id: '2',
        image: images.carousel2,
        darkImage: images.carousel2,
        title: 'Make suitable workouts and great results',
        subtitle: '',
    },
    {
        id: '3',
        image: images.carousel3,
        darkImage: images.carousel3,
        title: "Let's do a workout and live healthy with us",
        subtitle: '',
    },
];

const OnboardingScreen: React.FC<{ onDone?: () => void }> = ({ onDone }) => {
    const navigation = useNavigation<NavigationProp<any>>();
    const [currentIndex, setCurrentIndex] = useState(0);
    const listRef = useRef<FlatList>(null);
    const { colors, dark } = useTheme();

    const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 });
    const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    });

    // Update index when scroll finishes
    const onMomentumScrollEnd = (event: any) => {
        const offsetX = event.nativeEvent.contentOffset.x;
        const newIndex = Math.round(offsetX / SIZES.width);
        setCurrentIndex(newIndex);
    };

    const handleNext = () => {
        if (currentIndex < slides.length - 1) {
            const nextIndex = currentIndex + 1;
            setCurrentIndex(nextIndex);
            listRef.current?.scrollToOffset({ offset: SIZES.width * nextIndex, animated: true });
        } else {
            navigation.navigate('welcome');
        }
    };

    const renderItem = ({ item }: { item: Slide }) => (
        <View style={styles.slide}>
            <Image source={dark ? item.darkImage : item.image} style={styles.image} resizeMode="cover" />
            <Text style={[styles.title, { color: dark ? COLORS.white : COLORS.black }]}>{item.title}</Text>
            <Text style={[styles.subtitle, { color: colors.text }]}>{item.subtitle}</Text>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar hidden  />
            <FlatList
                data={slides}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                onMomentumScrollEnd={onMomentumScrollEnd}
                onViewableItemsChanged={onViewableItemsChanged.current}
                viewabilityConfig={viewConfig.current}
                ref={listRef}
                getItemLayout={(_, index) => ({ length: SIZES.width, offset: SIZES.width * index, index })}
            />
            <View style={styles.footer}>
                <View style={styles.pagination}>
                    {slides.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.dot,
                                currentIndex === index && styles.activeDot
                            ]}
                        />
                    ))}
                </View>
                <TouchableOpacity style={[styles.button, { backgroundColor: COLORS.primary }]} onPress={handleNext} activeOpacity={0.7}>
                    <Text style={[styles.buttonText, { color: COLORS.white }]}>{currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
        paddingBottom: 16,
        paddingTop: 0
    },
    slide: {
        width: SIZES.width,
        alignItems: 'center',
    },
    image: { 
        width: SIZES.width,
        height: SIZES.width * 1.2,
        marginHorizontal: 0,
        paddingHorizontal: 0
    },
    title: {
        fontSize: 36,
        fontFamily: 'bold',
        textAlign: 'center',
        marginTop: 30,
        paddingHorizontal: 26,
        color: COLORS.greyscale900,
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 14,
        paddingHorizontal: 30,
        color: '#737373',
        fontFamily: "medium"
    },
    footer: {
        paddingVertical: 20,
        alignItems: 'center',
    },
    pagination: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ccc',
        marginHorizontal: 4,
    },
    activeDot: {
        backgroundColor: COLORS.primary,
    },
    button: {
        backgroundColor: COLORS.primary,
        borderRadius: 25,
        paddingHorizontal: 60,
        width: SIZES.width - 32,
        alignItems: "center",
        justifyContent: "center",
        height: 48
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontFamily: 'bold',
    },
    background: {
        zIndex: -1,
        position: "absolute",
        top: 300
    }
});

export default OnboardingScreen;