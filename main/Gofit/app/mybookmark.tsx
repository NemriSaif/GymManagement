import { View, Text, StyleSheet, TouchableOpacity, Image, FlatList } from 'react-native';
import React, { useRef, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SIZES, icons, images } from '../constants';
import { useTheme } from '../theme/ThemeProvider';
import { ScrollView } from 'react-native-virtualized-view';
import VerticalWorkoutCard from '../components/VerticalWorkoutCard';
import RBSheet from 'react-native-raw-bottom-sheet';
import { myFavouriteWorkouts } from '../data';
import Button from '../components/Button';
import HorizontalBookmarkWorkoutCard from '../components/HorizontalBookmarkWorkoutCard';
import { NavigationProp, useNavigation } from '@react-navigation/native';

interface Workout {
    id: string;
    name: string;
    image: string;
    level: string;
    duration: number;
}

interface MyBookmarkProps {
    navigation: any;
}

const MyBookmark: React.FC<MyBookmarkProps> = () => {
    const navigation = useNavigation<NavigationProp<any>>();
    const refRBSheet = useRef<any>(null);
    const { colors, dark } = useTheme();
    const [selectedBookmarkItem, setSelectedBookmarkItem] = useState<Workout | null>(null);
    const [myBookmarkWorkouts, setMyBookmarkWorkouts] = useState<Workout[]>(myFavouriteWorkouts || []);
    const [selectedTab, setSelectedTab] = useState<'row' | 'column'>('row');

    const handleRemoveBookmark = () => {
        if (selectedBookmarkItem) {
            const updatedBookmarkWorkouts = myBookmarkWorkouts.filter(
                (workout) => workout.id !== selectedBookmarkItem.id
            );
            setMyBookmarkWorkouts(updatedBookmarkWorkouts);
            refRBSheet.current?.close();
        }
    };

    const renderHeader = () => (
        <View style={styles.headerContainer}>
            <View style={styles.headerLeft}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Image
                        source={icons.back}
                        resizeMode="contain"
                        style={[styles.backIcon, { tintColor: dark ? COLORS.white : COLORS.greyscale900 }]}
                    />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                    My Bookmark
                </Text>
            </View>
            <View style={styles.viewDashboard}>
                <TouchableOpacity onPress={() => setSelectedTab('column')}>
                    <Image
                        source={selectedTab === 'column' ? icons.document2 : icons.document2Outline}
                        resizeMode="contain"
                        style={styles.dashboardIcon}
                    />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setSelectedTab('row')}>
                    <Image
                        source={selectedTab === 'row' ? icons.dashboard : icons.dashboardOutline}
                        resizeMode="contain"
                        style={styles.dashboardIcon}
                    />
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderContent = () => (
        <View style={{ backgroundColor: dark ? COLORS.dark1 : COLORS.secondaryWhite, marginVertical: 16 }}>
            {selectedTab === 'row' ? (
                <FlatList
                    data={myBookmarkWorkouts}
                    keyExtractor={(item) => item.id}
                    numColumns={2}
                    columnWrapperStyle={{ gap: 2 }}
                    renderItem={({ item }) => (
                        <VerticalWorkoutCard
                            name={item.name}
                            image={item.image}
                            level={item.level}
                            duration={item.duration}
                            onPress={() => {
                                setSelectedBookmarkItem(item);
                                refRBSheet.current?.open();
                            }}
                        />
                    )}
                />
            ) : (
                <FlatList
                    data={myBookmarkWorkouts}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <HorizontalBookmarkWorkoutCard
                            name={item.name}
                            image={item.image}
                            level={item.level}
                            duration={item.duration}
                            onPress={() => {
                                setSelectedBookmarkItem(item);
                                refRBSheet.current?.open();
                            }}
                        />
                    )}
                />
            )}
        </View>
    );

    return (
        <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                {renderHeader()}
                <ScrollView showsVerticalScrollIndicator={false}>{renderContent()}</ScrollView>
            </View>
            <RBSheet
                ref={refRBSheet}
                closeOnPressMask
                height={360}
                customStyles={{
                    wrapper: { backgroundColor: 'rgba(0,0,0,0.5)' },
                    draggableIcon: { backgroundColor: dark ? COLORS.greyscale300 : COLORS.greyscale300 },
                    container: {
                        borderTopRightRadius: 32,
                        borderTopLeftRadius: 32,
                        height: 360,
                        backgroundColor: dark ? COLORS.dark2 : COLORS.white,
                        alignItems: 'center',
                        width: '100%',
                    },
                }}
            >
                <Text style={[styles.bottomSubtitle, { color: dark ? COLORS.white : COLORS.black }]}>
                    Remove from Bookmark?
                </Text>
                <View style={styles.separateLine} />
                <View style={[styles.selectedBookmarkContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.tertiaryWhite }]}>
                    <HorizontalBookmarkWorkoutCard
                        name={selectedBookmarkItem?.name || ""}
                        image={selectedBookmarkItem?.image || images.mainImage4}
                        level={selectedBookmarkItem?.level || ""}
                        duration={selectedBookmarkItem?.duration || 0}
                        onPress={() => navigation.navigate('workoutdetails')}
                    />
                </View>
                <View style={styles.bottomContainer}>
                    <Button
                        title="Cancel"
                        style={{
                            width: (SIZES.width - 32) / 2 - 8,
                            backgroundColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                            borderRadius: 32,
                            borderColor: dark ? COLORS.dark3 : COLORS.tansparentPrimary,
                        }}
                        textColor={dark ? COLORS.white : COLORS.primary}
                        onPress={() => refRBSheet.current?.close()}
                    />
                    <Button title="Yes, Remove" filled style={styles.removeButton} onPress={handleRemoveBookmark} />
                </View>
            </RBSheet>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    area: {
        flex: 1,
        backgroundColor: COLORS.white,
        padding: 16,
    },
    container: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    headerContainer: {
        flexDirection: 'row',
        width: SIZES.width - 32,
        justifyContent: 'space-between',
        marginBottom: 0,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    backIcon: {
        height: 24,
        width: 24,
        tintColor: COLORS.black,
    },
    headerTitle: {
        fontSize: 22,
        fontFamily: 'bold',
        color: COLORS.black,
        marginLeft: 16,
    },
    bottomContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 12,
        paddingHorizontal: 16,
        width: '100%',
    },
    removeButton: {
        width: (SIZES.width - 32) / 2 - 8,
        backgroundColor: COLORS.primary,
        borderRadius: 32,
    },
    bottomSubtitle: {
        fontSize: 22,
        fontFamily: 'bold',
        color: COLORS.greyscale900,
        textAlign: 'center',
        marginVertical: 12,
    },
    selectedBookmarkContainer: {
        marginVertical: 16,
        backgroundColor: COLORS.tertiaryWhite,
    },
    separateLine: {
        width: '100%',
        height: 0.2,
        backgroundColor: COLORS.greyscale300,
        marginHorizontal: 16,
    },
    viewDashboard: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 36,
        justifyContent: 'space-between',
    },
    dashboardIcon: {
        width: 16,
        height: 16,
        tintColor: COLORS.primary,
    },
});

export default MyBookmark;
