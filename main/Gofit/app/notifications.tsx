import { FontAwesome5 } from '@expo/vector-icons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import React from 'react';
import { Dimensions, Image, SectionList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, icons, SIZES } from '../constants';
import { useTheme } from '../theme/ThemeProvider';

const { width } = Dimensions.get('window');

type NotificationItem = {
  id: string;
  title: string;
  subtitle: string;
  iconName: any;
  iconBg: string;
};

type Section = {
  title: string;
  data: NotificationItem[];
};

const sections: Section[] = [
  {
    title: 'Today',
    data: [
      {
        id: '1',
        title: 'Welcome to Premium!',
        subtitle: 'Enjoy the benefits',
        iconName: 'crown',
        iconBg: '#418BFF',
      },
      {
        id: '2',
        title: 'Payment Successful!',
        subtitle: 'Thank you for subscribing to premium',
        iconName: 'wallet',
        iconBg: '#43C6B7',
      },
      {
        id: '3',
        title: '20% OFF discount for you',
        subtitle: 'Get premium and get a 20% discount',
        iconName: 'tag',
        iconBg: '#F5B50A',
      },
    ],
  },
  {
    title: 'Yesterday',
    data: [
      {
        id: '4',
        title: 'Credit Card Connected!',
        subtitle: 'Credit Card has been linked!',
        iconName: 'credit-card',
        iconBg: '#FFA500',
      },
    ],
  },
  {
    title: 'December 22, 2022',
    data: [
      {
        id: '5',
        title: 'Account Setup Successful!',
        subtitle: 'Your account has been created!',
        iconName: 'user-alt',
        iconBg: '#4CD964',
      },
    ],
  },
];

const Notifications = () => {
  const { colors, dark } = useTheme();
  const navigation = useNavigation<NavigationProp<any>>();
  /**
   * Render header
   */
  /**
   * Render header
   */
  const renderHeader = () => {
    return (
      <View style={styles.headerContainer}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}>
            <Image
              source={icons.back}
              resizeMode='contain'
              style={[styles.backIcon, {
                tintColor: dark ? COLORS.white : COLORS.greyscale900
              }]}
            />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, {
            color: dark ? COLORS.white : COLORS.greyscale900
          }]}>
            Notifications
          </Text>
        </View>
        <TouchableOpacity>
          <Image
            source={icons.moreCircle}
            resizeMode='contain'
            style={[styles.moreIcon, {
              tintColor: dark ? COLORS.white : COLORS.greyscale900
            }]}
          />
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <SafeAreaView style={[styles.area, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {renderHeader()}
        <View>
          <SectionList
            sections={sections}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            stickySectionHeadersEnabled={false}
            renderSectionHeader={({ section: { title } }) => (
              <Text style={[styles.sectionHeader, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>{title}</Text>
            )}
            renderItem={({ item }) => (
              <TouchableOpacity style={[styles.card, { backgroundColor: dark ? COLORS.dark2 : '#fff' }]} activeOpacity={0.8}>
                <View style={[styles.iconWrapper, { backgroundColor: item.iconBg }]}>
                  <FontAwesome5 name={item.iconName} size={24} color="#fff" />
                </View>
                <View style={styles.textWrapper}>
                  <Text style={[styles.itemTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>{item.title}</Text>
                  <Text style={[styles.itemSubtitle, { color: dark ? COLORS.grayscale400 : COLORS.grayscale700 }]}>{item.subtitle}</Text>
                </View>
              </TouchableOpacity>
            )}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
          />
        </View>
      </View>
    </SafeAreaView>
  )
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
    width: SIZES.width - 32,
    justifyContent: "space-between",
    marginBottom: 16
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center"
  },
  backIcon: {
    height: 24,
    width: 24,
    tintColor: COLORS.black
  },
  headerTitle: {
    fontSize: 20,
    fontFamily: 'bold',
    color: COLORS.black,
    marginLeft: 16
  },
  moreIcon: {
    width: 24,
    height: 24,
    tintColor: COLORS.black
  },
  listContent: { paddingHorizontal: 6, paddingBottom: 32 },
  sectionHeader: {
    fontSize: 18,
    fontFamily: 'bold',
    color: COLORS.greyscale900,
    marginBottom: 8,
    marginTop: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 24,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textWrapper: { flex: 1 },
  itemTitle: {
    fontSize: 18,
    fontFamily: "bold",
    color: COLORS.greyscale900,
    marginBottom: 4
  },
  itemSubtitle: {
    fontSize: 14,
    color: COLORS.grayscale700,
    marginTop: 4,
    fontFamily: "regular"
  },
  separator: { height: 16 },
})

export default Notifications