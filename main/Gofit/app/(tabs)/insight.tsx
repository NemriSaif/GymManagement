import { View, Text, StyleSheet, Image, FlatList, TouchableOpacity } from 'react-native';
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SimpleLineIcons } from "@expo/vector-icons";
import { ScrollView } from "react-native-virtualized-view";
import { useTheme } from '@/theme/ThemeProvider';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { COLORS, icons, images, SIZES } from '@/constants';
import SectionHeader from '@/components/SectionHeader';
import { finishedWorkouts } from '@/data';
import HorizontalWorkoutCard from '@/components/HorizontalWorkoutCard';
import ProgressCircle from '@/components/ProgressCircle';

const Insight = () => {
  const { colors, dark } = useTheme();
  const navigation = useNavigation<NavigationProp<any>>();

  /**
   * render header
   */
  const renderHeader = () => {
    return (
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <Image
            source={images.logo}
            resizeMode='contain'
            style={styles.logoIcon}
          />
          <Text style={[styles.headerTitle, {
            color: dark ? COLORS.white : COLORS.greyscale900
          }]}>Insights</Text>
        </View>
        <Image
          source={icons.moreCircle}
          resizeMode='contain'
          style={[styles.moreIcon, {
            tintColor: dark ? COLORS.secondaryWhite : COLORS.greyscale900
          }]}
        />
      </View>
    );
  };

  /**
   * render finished workouts
   */
  const renderFinishedWorkouts = () => {
    return (
      <View>
        <SectionHeader
          title="Finished Workout"
          subtitle="See All"
          onPress={() => navigation.navigate("finishedworkouts")}
        />
        <FlatList
          data={finishedWorkouts.slice(0, 4)}
          keyExtractor={(item, index) => index.toString()}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <HorizontalWorkoutCard
              name={item.name}
              image={item.image}
              level={item.level}
              duration={item.duration}
              onPress={() => navigation.navigate("workoutdetails", { workout: item })}
            />
          )}
        />
      </View>
    );
  };

  /**
   * render insights
   */
  const renderInsights = () => {
    const [currentDate, setCurrentDate] = useState<Date>(new Date());
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    // Function to generate dates for the current week
    const generateWeekDates = (startDate: Date): Date[] => {
      const dates = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(startDate);
        date.setDate(startDate.getDate() + i);
        dates.push(date);
      }
      return dates;
    };

    // Format date as "[Day, Date]"
    const formatDate = (date: Date): string => {
      const options = { weekday: 'short', day: 'numeric' } as const;
      return date.toLocaleDateString('en-US', options);
    };

    // Format month and year as "Month YYYY"
    const formatMonthYear = (date: Date): string => {
      const options = { month: 'long', year: 'numeric' } as const;
      return date.toLocaleDateString('en-US', options);
    };

    // Function to handle date selection
    const handleDateSelect = (date: Date) => {
      setSelectedDate(date);
    };

    return (
      <View style={styles.insightContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))}>
            <SimpleLineIcons name="arrow-left-circle" size={24} color={dark ? COLORS.grayscale200 : COLORS.greyScale800} />
          </TouchableOpacity>
          <Text style={[styles.monthYear, {
            color: dark ? COLORS.white : COLORS.greyscale900
          }]}>{formatMonthYear(currentDate)}</Text>
          <TouchableOpacity onPress={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))}>
            <SimpleLineIcons name="arrow-right-circle" size={24} color={dark ? COLORS.grayscale200 : COLORS.greyScale800} />
          </TouchableOpacity>
        </View>
        <View style={styles.dateContainer}>
          {generateWeekDates(currentDate).map((date) => (
            <TouchableOpacity
              key={date.toISOString()}
              onPress={() => handleDateSelect(date)}
              style={[
                styles.dateCell,
                { backgroundColor: dark ? COLORS.dark2 : "#f5f5f5" },
                selectedDate && selectedDate.getDate() === date.getDate() && styles.selectedDateCell,
              ]}>
              <Text style={[styles.dayText,
              selectedDate && selectedDate.getDate() === date.getDate() && styles.selectedDayText
              ]}>{date.toLocaleDateString('en-US', { weekday: "narrow" })}</Text>
              <Text style={[styles.dateText,
              { color: dark ? COLORS.white : COLORS.greyscale900 },
              selectedDate && selectedDate.getDate() === date.getDate() && styles.selectedDateText
              ]}>{date.getDate()}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.progressContainer}>
          <ProgressCircle progress={950} goal={1100} primaryColor="blue" name="Cal" />
        </View>
        <View style={styles.viewContainer}>
          <ProgressCircle progress={64} goal={80} primaryColor={COLORS.yellow} name="Workout" />
          <ProgressCircle progress={50} goal={120} primaryColor={COLORS.red2} name="Minutes" />
          <ProgressCircle progress={72} goal={120} primaryColor={COLORS.blue2} name="bpm" />
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <ScrollView showsVerticalScrollIndicator={false}>
          {renderInsights()}
          {renderFinishedWorkouts()}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  area: {
    flex: 1,
    backgroundColor: COLORS.white
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 16
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: 'center'
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: 'center'
  },
  logoIcon: {
    width: 28,
    height: 28,
    tintColor: COLORS.primary,
    marginRight: 12
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "bold",
    color: COLORS.greyscale900
  },
  moreIcon: {
    width: 24,
    height: 24,
    tintColor: COLORS.greyscale900
  },
  insightContainer: {
    marginVertical: 32
  },

  header: {
    flexDirection: 'row',
    width: SIZES.width - 32,
    alignItems: 'center',
    justifyContent: "space-between",
    marginBottom: 10,
  },
  monthYear: {
    fontSize: 20,
    fontFamily: 'bold',
    marginHorizontal: 10,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  dateCell: {
    alignItems: 'center',
    marginVertical: 5,
    backgroundColor: "#f5f5f5",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectedDateCell: {
    backgroundColor: COLORS.primary,
  },
  dayText: {
    fontSize: 16,
    fontFamily: 'medium',
    color: COLORS.grayscale700
  },
  dateText: {
    fontSize: 20,
    fontFamily: 'semiBold',
  },
  selectedDateText: {
    color: COLORS.white,
  },
  selectedDayText: {
    color: COLORS.white,
  },
  viewContainer: {
    width: SIZES.width - 32,
    justifyContent: "space-between",
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  progressContainer: {
    marginTop: 16
  }
});

export default Insight;
