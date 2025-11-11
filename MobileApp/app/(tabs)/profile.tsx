import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  TextInput,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, images } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { launchImagePicker } from '../../utils/ImagePickerHelper';
import { router } from 'expo-router';
import { userService } from '../../services/user';

const { width } = Dimensions.get('window');

export default function ProfileScreen() {
  const { dark, colors } = useTheme();
  const { user, logout, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profileImage, setProfileImage] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    age: '',
    weight: '',
    height: '',
    fitness_goal: '',
    activity_level: '',
    medical_conditions: '',
    emergency_contact: '',
    emergency_phone: '',
    joinDate: ''
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setProfileLoading(true);
      const response = await userService.getProfile();
      if (response && response.data) {
        const profile = response.data;
        setProfileData(prev => ({
          ...prev,
          name: profile.name || prev.name,
          email: profile.email || prev.email,
          phone: profile.phone || '',
          age: profile.age ? profile.age.toString() : '',
          weight: profile.weight ? profile.weight.toString() : '',
          height: profile.height ? profile.height.toString() : '',
          fitness_goal: profile.fitness_goal || '',
          activity_level: profile.activity_level || '',
          medical_conditions: profile.medical_conditions || '',
          emergency_contact: profile.emergency_contact || '',
          emergency_phone: profile.emergency_phone || '',
          joinDate: profile.created_at ? new Date(profile.created_at).toLocaleDateString() : ''
        }));

        if (profile.avatar) {
          setProfileImage({ uri: profile.avatar });
        }

        updateUser(profile);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile data');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setLoading(true);
      const dataToSave: any = {};
      
      if (profileData.name?.trim()) dataToSave.name = profileData.name.trim();
      if (profileData.phone?.trim()) dataToSave.phone = profileData.phone.trim();
      if (profileData.age?.trim()) dataToSave.age = parseInt(profileData.age.trim());
      if (profileData.weight?.trim()) dataToSave.weight = parseFloat(profileData.weight.trim());
      if (profileData.height?.trim()) dataToSave.height = parseFloat(profileData.height.trim());
      if (profileData.fitness_goal?.trim()) dataToSave.fitness_goal = profileData.fitness_goal.trim();
      if (profileData.activity_level?.trim()) dataToSave.activity_level = profileData.activity_level.trim();
      if (profileData.medical_conditions?.trim()) dataToSave.medical_conditions = profileData.medical_conditions.trim();
      if (profileData.emergency_contact?.trim()) dataToSave.emergency_contact = profileData.emergency_contact.trim();
      if (profileData.emergency_phone?.trim()) dataToSave.emergency_phone = profileData.emergency_phone.trim();
      
      if (profileImage?.uri) {
        dataToSave.avatar = profileImage.uri;
      }
      
      await userService.updateProfile(dataToSave);
      updateUser(dataToSave);
      
      Alert.alert('Success', 'Profile updated successfully!');
      setIsEditing(false);
      await loadProfile();
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('Error', 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await launchImagePicker();
      if (result) {
        try {
          const response = await userService.uploadProfilePicture(result);
          if (response.success && response.data && response.data.url) {
            await userService.updateProfile({ avatar: response.data.url });
            updateUser({ avatar: response.data.url });
            Alert.alert('Success', 'Profile picture updated successfully!');
            setProfileImage({ uri: response.data.url });
          } else {
            Alert.alert('Error', 'Failed to upload profile picture');
          }
        } catch (uploadError) {
          console.error('Error uploading profile picture:', uploadError);
          Alert.alert('Error', 'Failed to upload profile picture');
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  const calculateBMI = () => {
    if (profileData.weight && profileData.height) {
      const weight = parseFloat(profileData.weight);
      const height = parseFloat(profileData.height) / 100;
      if (height > 0) {
        return (weight / (height * height)).toFixed(1);
      }
    }
    return '--';
  };

  const getBMIStatus = () => {
    const bmi = parseFloat(calculateBMI());
    if (isNaN(bmi)) return { text: 'N/A', color: COLORS.gray };
    if (bmi < 18.5) return { text: 'Underweight', color: '#3b82f6' };
    if (bmi < 25) return { text: 'Normal', color: '#10b981' };
    if (bmi < 30) return { text: 'Overweight', color: '#f59e0b' };
    return { text: 'Obese', color: '#ef4444' };
  };

  const renderHeader = () => (
    <View style={[styles.headerBar, { backgroundColor: dark ? COLORS.dark1 : COLORS.white }]}>
      <View style={styles.headerLeft}>
        <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Profile
        </Text>
      </View>
      <TouchableOpacity
        style={styles.settingsIconButton}
        onPress={() => router.push('/settings')}
      >
        <Ionicons 
          name="settings-outline" 
          size={22} 
          color={dark ? COLORS.white : COLORS.greyscale900} 
        />
      </TouchableOpacity>
    </View>
  );

  const renderProfileCard = () => (
    <View style={[styles.profileCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
      <View style={styles.profileRow}>
        <View style={styles.avatarContainer}>
          <Image
            source={
              profileImage?.uri ? { uri: profileImage.uri} : 
              (user?.avatar ? { uri: user.avatar } : images.user1)
            }
            style={styles.profileAvatar}
          />
          <TouchableOpacity
            onPress={pickImage}
            style={styles.editAvatarButton}
          >
            <Ionicons name="camera" size={14} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            {profileData.name || profileData.email?.split('@')[0] || 'User'}
          </Text>
          <Text style={[styles.profileEmail, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
            {profileData.email}
          </Text>
          <View style={styles.roleContainer}>
            <View style={[
              styles.roleChip,
              { backgroundColor: user?.role === 'coach' ? '#10b981' : '#6366f1' }
            ]}>
              <Text style={styles.roleChipText}>
                {user?.role?.toUpperCase() || 'MEMBER'}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );

  const renderHealthMetrics = () => {
    const bmiStatus = getBMIStatus();
    
    const metrics = [
      { label: 'Weight', value: profileData.weight || '--', unit: 'kg', icon: 'body-outline', color: '#6366f1' },
      { label: 'Height', value: profileData.height || '--', unit: 'cm', icon: 'resize-outline', color: '#10b981' },
      { label: 'BMI', value: calculateBMI(), unit: bmiStatus.text, icon: 'pulse-outline', color: bmiStatus.color },
      { label: 'Age', value: profileData.age || '--', unit: 'years', icon: 'calendar-outline', color: '#f59e0b' },
    ];

    return (
      <View style={[styles.sectionCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Health Metrics
          </Text>
        </View>
        
        <View style={styles.metricsGrid}>
          {metrics.map((metric, index) => (
            <View 
              key={index} 
              style={[
                styles.metricItem,
                { 
                  backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                  borderColor: dark ? '#2d3748' : '#e5e7eb'
                }
              ]}
            >
              <View style={styles.metricHeader}>
                <Ionicons name={metric.icon as any} size={18} color={metric.color} />
                <Text style={[styles.metricLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  {metric.label}
                </Text>
              </View>
              <View style={styles.metricContent}>
                <Text style={[styles.metricValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                  {metric.value}
                </Text>
                <Text style={[styles.metricUnit, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  {metric.unit}
                </Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderQuickActions = () => {
    const actions = [
      { icon: 'barbell-outline', label: 'Workouts', route: '/workouts', color: '#6366f1' },
      { icon: 'restaurant-outline', label: 'Diet Plans', route: '/diet-plans', color: '#10b981' },
      { icon: 'trending-up-outline', label: 'Progress', route: '/progress-logs', color: '#f59e0b' },
      { icon: 'calendar-clear-outline', label: 'Bookings', route: '/bookings', color: '#ec4899' },
    ];

    return (
      <View style={[styles.sectionCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Quick Access
          </Text>
        </View>

        <View style={styles.actionsGrid}>
          {actions.map((action, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.actionItem,
                { 
                  backgroundColor: dark ? COLORS.dark3 : '#fafafa',
                  borderColor: dark ? '#2d3748' : '#e5e7eb'
                }
              ]}
              onPress={() => router.push(action.route as any)}
            >
              <Ionicons name={action.icon as any} size={20} color={action.color} />
              <Text style={[styles.actionLabel, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {action.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderProfileInfo = () => (
    <View style={[styles.sectionCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          Personal Information
        </Text>
        <TouchableOpacity
          style={styles.editIconButton}
          onPress={() => setIsEditing(!isEditing)}
        >
          <Ionicons 
            name={isEditing ? "close" : "pencil"} 
            size={18} 
            color={dark ? COLORS.white : COLORS.greyscale900} 
          />
        </TouchableOpacity>
      </View>

      {isEditing ? (
        <View style={styles.editForm}>
          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Full Name
            </Text>
            <View style={[
              styles.inputContainer, 
              { 
                backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                borderColor: dark ? '#2d3748' : '#e5e7eb'
              }
            ]}>
              <Ionicons name="person-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
              <TextInput
                style={[styles.input, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                value={profileData.name}
                onChangeText={(text) => setProfileData({...profileData, name: text})}
                placeholder="Enter your name"
                placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              />
            </View>
          </View>

          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Phone Number
            </Text>
            <View style={[
              styles.inputContainer, 
              { 
                backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                borderColor: dark ? '#2d3748' : '#e5e7eb'
              }
            ]}>
              <Ionicons name="call-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
              <TextInput
                style={[styles.input, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                value={profileData.phone}
                onChangeText={(text) => setProfileData({...profileData, phone: text})}
                placeholder="Enter phone number"
                placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          <View style={[styles.inputRow, { gap: 12 }]}>
            <View style={[styles.inputWrapper, { flex: 1 }]}>
              <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Weight (kg)
              </Text>
              <View style={[
                styles.inputContainer, 
                { 
                  backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                  borderColor: dark ? '#2d3748' : '#e5e7eb'
                }
              ]}>
                <TextInput
                  style={[styles.input, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                  value={profileData.weight}
                  onChangeText={(text) => setProfileData({...profileData, weight: text})}
                  placeholder="kg"
                  placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={[styles.inputWrapper, { flex: 1 }]}>
              <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Height (cm)
              </Text>
              <View style={[
                styles.inputContainer, 
                { 
                  backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                  borderColor: dark ? '#2d3748' : '#e5e7eb'
                }
              ]}>
                <TextInput
                  style={[styles.input, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                  value={profileData.height}
                  onChangeText={(text) => setProfileData({...profileData, height: text})}
                  placeholder="cm"
                  placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={[styles.inputWrapper, { flex: 1 }]}>
              <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                Age
              </Text>
              <View style={[
                styles.inputContainer, 
                { 
                  backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                  borderColor: dark ? '#2d3748' : '#e5e7eb'
                }
              ]}>
                <TextInput
                  style={[styles.input, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                  value={profileData.age}
                  onChangeText={(text) => setProfileData({...profileData, age: text})}
                  placeholder="Age"
                  placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <View style={styles.inputWrapper}>
            <Text style={[styles.inputLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              Fitness Goal
            </Text>
            <View style={[
              styles.inputContainer, 
              { 
                backgroundColor: dark ? COLORS.dark3 : '#f9fafb',
                borderColor: dark ? '#2d3748' : '#e5e7eb'
              }
            ]}>
              <Ionicons name="trophy-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
              <TextInput
                style={[styles.input, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
                value={profileData.fitness_goal}
                onChangeText={(text) => setProfileData({...profileData, fitness_goal: text})}
                placeholder="E.g., Weight loss, Muscle gain"
                placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
              />
            </View>
          </View>

          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveProfile}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.cancelButton, { backgroundColor: dark ? COLORS.dark3 : '#f3f4f6' }]}
              onPress={() => setIsEditing(false)}
            >
              <Text style={[styles.cancelButtonText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.infoList}>
          {profileData.phone && (
            <View style={[styles.infoRow, { borderBottomColor: dark ? '#2d3748' : 'rgba(0, 0, 0, 0.05)' }]}>
              <View style={styles.infoLabelContainer}>
                <Ionicons name="call-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
                <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Phone
                </Text>
              </View>
              <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {profileData.phone}
              </Text>
            </View>
          )}

          {profileData.fitness_goal && (
            <View style={[styles.infoRow, { borderBottomColor: dark ? '#2d3748' : 'rgba(0, 0, 0, 0.05)' }]}>
              <View style={styles.infoLabelContainer}>
                <Ionicons name="trophy-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
                <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Fitness Goal
                </Text>
              </View>
              <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {profileData.fitness_goal}
              </Text>
            </View>
          )}

          {profileData.activity_level && (
            <View style={[styles.infoRow, { borderBottomColor: dark ? '#2d3748' : 'rgba(0, 0, 0, 0.05)' }]}>
              <View style={styles.infoLabelContainer}>
                <Ionicons name="flash-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
                <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Activity Level
                </Text>
              </View>
              <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {profileData.activity_level}
              </Text>
            </View>
          )}

          {profileData.joinDate && (
            <View style={[styles.infoRow, { borderBottomColor: dark ? '#2d3748' : 'rgba(0, 0, 0, 0.05)' }]}>
              <View style={styles.infoLabelContainer}>
                <Ionicons name="calendar-outline" size={18} color={dark ? COLORS.gray3 : COLORS.gray} />
                <Text style={[styles.infoLabel, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
                  Member Since
                </Text>
              </View>
              <Text style={[styles.infoValue, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
                {profileData.joinDate}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );

  const renderLogoutButton = () => (
    <TouchableOpacity
      style={styles.logoutButton}
      onPress={handleLogout}
    >
      <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
      <Text style={styles.logoutText}>Logout</Text>
    </TouchableOpacity>
  );

  if (profileLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={[styles.loadingMessage, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading profile...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {renderHeader()}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {renderProfileCard()}
        {renderHealthMetrics()}
        {renderQuickActions()}
        {renderProfileInfo()}
        {renderLogoutButton()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingMessage: {
    fontSize: 16,
    marginTop: 16,
    fontWeight: '500',
  },
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  settingsIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileCard: {
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  profileAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 8,
  },
  roleContainer: {
    flexDirection: 'row',
  },
  roleChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  roleChipText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  editIconButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  metricHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  metricContent: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  metricValue: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  metricUnit: {
    fontSize: 11,
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  actionItem: {
    width: '48%',
    padding: 16,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  editForm: {
    gap: 16,
  },
  inputWrapper: {
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 10,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  inputRow: {
    flexDirection: 'row',
  },
  buttonRow: {
    gap: 10,
    marginTop: 8,
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cancelButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  infoList: {
    gap: 0,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ef4444',
    marginHorizontal: 16,
    marginBottom: 20,
    paddingVertical: 14,
    borderRadius: 10,
    gap: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
