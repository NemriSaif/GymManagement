import React, { useState, useEffect, useCallback } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  FlatList, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator,
  TextInput,
  Alert,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, images } from '../../constants';
import { messageService, Conversation, User } from '../../services/messages';
import { useAuth } from '../../contexts/AuthContext';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE_URL } from '../../services/api';

const { width } = Dimensions.get('window');

export default function MessagesScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [otherUsers, setOtherUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showOtherUsers, setShowOtherUsers] = useState(false);

  const getAbsoluteAvatarUrl = (avatarUrl?: string) => {
    if (!avatarUrl) return undefined;
    
    let finalUrl: string;
    
    if (avatarUrl.match(/^https?:\/\//)) {
      finalUrl = avatarUrl.replace(/http:\/\/(192\.168\.\d+\.\d+|localhost):3001/, API_BASE_URL);
    } else if (avatarUrl.startsWith('/')) {
      finalUrl = `${API_BASE_URL}${avatarUrl}`;
    } else {
      finalUrl = `${API_BASE_URL}/${avatarUrl}`;
    }
    
    finalUrl = finalUrl.replace('/api/uploads/', '/uploads/');
    return finalUrl;
  };

  const otherUsersLabel = user?.role === 'coach' ? 'Clients' : 'Coaches';
  const otherUsersRole = user?.role === 'coach' ? 'client' : 'coach';

  useEffect(() => {
    loadData();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      setLoading(true);
      const [conversationsResponse, usersResponse] = await Promise.all([
        messageService.getConversations(),
        messageService.getOtherUsers(otherUsersRole)
      ]);
      
      setConversations(conversationsResponse.data || []);
      setOtherUsers(usersResponse.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
      Alert.alert('Error', 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString: string) => {
    if (!dateString) return 'Unknown';
    
    try {
      const date = new Date(dateString);
      
      if (isNaN(date.getTime())) {
        return 'Invalid date';
      }
      
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      } else if (diffDays <= 7) {
        return date.toLocaleDateString([], { weekday: 'short' });
      } else {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
      }
    } catch (error) {
      return 'Invalid date';
    }
  };

  const startConversation = (otherUser: User) => {
    router.push(`/chat/${otherUser.id}?name=${encodeURIComponent(otherUser.name)}&role=${otherUser.role}`);
  };

  const openConversation = (conversation: Conversation) => {
    router.push(`/chat/${conversation.other_user_id}?name=${encodeURIComponent(conversation.other_user.name)}&role=${conversation.other_user.role}`);
  };

  const renderConversationItem = ({ item }: { item: Conversation }) => {
    const avatarUrl = getAbsoluteAvatarUrl(item.other_user.avatar);
    const hasUnread = item.unread_count > 0;
    
    return (
      <TouchableOpacity
        style={[styles.conversationCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
        onPress={() => openConversation(item)}
        activeOpacity={0.7}
      >
        <View style={styles.avatarContainer}>
          <Image
            source={avatarUrl ? { uri: avatarUrl } : images.user1}
            style={styles.avatar}
            defaultSource={images.user1}
          />
          {hasUnread && <View style={styles.onlineDot} />}
        </View>

        <View style={styles.messageContent}>
          <View style={styles.messageHeader}>
            <View style={styles.nameContainer}>
              <Text style={[
                styles.userName, 
                { color: dark ? COLORS.white : COLORS.greyscale900 },
                hasUnread && { fontWeight: '700' }
              ]} numberOfLines={1}>
                {item.other_user.name}
              </Text>
              {item.other_user.role === 'coach' && (
                <View style={styles.coachBadge}>
                  <Ionicons name="star" size={10} color="#FFFFFF" />
                </View>
              )}
            </View>
            <Text style={[styles.timestamp, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
              {formatTime(item.updated_at)}
            </Text>
          </View>

          <View style={styles.messagePreview}>
            <Text 
              style={[
                styles.lastMessage, 
                { color: dark ? COLORS.gray3 : COLORS.gray },
                hasUnread && { 
                  color: dark ? COLORS.white : COLORS.greyscale900,
                  fontWeight: '600'
                }
              ]}
              numberOfLines={1}
            >
              {item.last_message?.content || 'No messages yet'}
            </Text>
            {hasUnread && (
              <View style={styles.unreadBadge}>
                <Text style={styles.unreadText}>{item.unread_count}</Text>
              </View>
            )}
          </View>
        </View>

        <Ionicons name="chevron-forward" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
      </TouchableOpacity>
    );
  };

  const renderOtherUserItem = ({ item }: { item: User }) => {
    const avatarUrl = getAbsoluteAvatarUrl(item.avatar);
    
    return (
      <TouchableOpacity
        style={[styles.userCard, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}
        onPress={() => startConversation(item)}
        activeOpacity={0.7}
      >
        <Image
          source={avatarUrl ? { uri: avatarUrl } : images.user1}
          style={styles.avatar}
          defaultSource={images.user1}
        />

        <View style={styles.userContent}>
          <View style={styles.userHeader}>
            <Text style={[styles.userName, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
              {item.name}
            </Text>
            {item.role === 'coach' && (
              <View style={[styles.roleBadge, { backgroundColor: '#6366f1' }]}>
                <Ionicons name="star" size={10} color="#FFFFFF" />
                <Text style={styles.roleBadgeText}>Coach</Text>
              </View>
            )}
          </View>
          <Text style={[styles.userEmail, { color: dark ? COLORS.gray3 : COLORS.gray }]} numberOfLines={1}>
            {item.email}
          </Text>
        </View>

        <TouchableOpacity 
          style={styles.chatButton}
          onPress={() => startConversation(item)}
        >
          <Ionicons name="chatbubble-outline" size={20} color="#6366f1" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
        Messages
      </Text>
      <TouchableOpacity
        style={styles.headerButton}
        onPress={() => setShowOtherUsers(!showOtherUsers)}
      >
        <Ionicons 
          name={showOtherUsers ? "chatbubbles" : "person-add"} 
          size={24} 
          color={dark ? COLORS.white : COLORS.greyscale900} 
        />
      </TouchableOpacity>
    </View>
  );

  const renderSearchBar = () => (
    <View style={[styles.searchContainer, { backgroundColor: dark ? COLORS.dark2 : COLORS.white }]}>
      <Ionicons name="search-outline" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
      <TextInput
        style={[styles.searchInput, { color: dark ? COLORS.white : COLORS.greyscale900 }]}
        placeholder="Search conversations..."
        placeholderTextColor={dark ? COLORS.gray3 : COLORS.gray}
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
      {searchQuery !== '' && (
        <TouchableOpacity onPress={() => setSearchQuery('')}>
          <Ionicons name="close-circle" size={20} color={dark ? COLORS.gray3 : COLORS.gray} />
        </TouchableOpacity>
      )}
    </View>
  );

  const renderTabs = () => (
    <View style={[styles.tabsContainer, { backgroundColor: dark ? COLORS.dark2 : '#f3f4f6' }]}>
      <TouchableOpacity
        style={[
          styles.tab,
          !showOtherUsers && styles.activeTab,
          !showOtherUsers && { backgroundColor: dark ? '#6366f1' : '#6366f1' }
        ]}
        onPress={() => setShowOtherUsers(false)}
      >
        <Ionicons 
          name="chatbubbles-outline" 
          size={18} 
          color={!showOtherUsers ? '#FFFFFF' : (dark ? COLORS.gray3 : COLORS.gray)} 
        />
        <Text style={[
          styles.tabText,
          { color: !showOtherUsers ? '#FFFFFF' : (dark ? COLORS.gray3 : COLORS.gray) }
        ]}>
          Chats ({conversations.length})
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[
          styles.tab,
          showOtherUsers && styles.activeTab,
          showOtherUsers && { backgroundColor: dark ? '#6366f1' : '#6366f1' }
        ]}
        onPress={() => setShowOtherUsers(true)}
      >
        <Ionicons 
          name="people-outline" 
          size={18} 
          color={showOtherUsers ? '#FFFFFF' : (dark ? COLORS.gray3 : COLORS.gray)} 
        />
        <Text style={[
          styles.tabText,
          { color: showOtherUsers ? '#FFFFFF' : (dark ? COLORS.gray3 : COLORS.gray) }
        ]}>
          {otherUsersLabel} ({otherUsers.length})
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderEmptyState = () => {
    const isSearching = searchQuery.trim() !== '';
    
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Ionicons 
            name={showOtherUsers ? "people-outline" : "chatbubbles-outline"} 
            size={64} 
            color={dark ? COLORS.gray3 : COLORS.gray} 
          />
        </View>
        <Text style={[styles.emptyTitle, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
          {isSearching 
            ? 'No Results Found' 
            : showOtherUsers 
              ? `No ${otherUsersLabel} Available`
              : 'No Conversations Yet'}
        </Text>
        <Text style={[styles.emptySubtitle, { color: dark ? COLORS.gray3 : COLORS.gray }]}>
          {isSearching 
            ? 'Try adjusting your search' 
            : showOtherUsers
              ? `No ${otherUsersLabel.toLowerCase()} are available right now`
              : `Start a conversation with a ${otherUsersRole}`}
        </Text>
        {!showOtherUsers && !isSearching && (
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => setShowOtherUsers(true)}
          >
            <Ionicons name="person-add-outline" size={18} color="#FFFFFF" />
            <Text style={styles.emptyButtonText}>Find {otherUsersLabel}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const filteredConversations = conversations.filter(conv =>
    conv.other_user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredOtherUsers = otherUsers.filter(otherUser =>
    otherUser.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    otherUser.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={[styles.loadingText, { color: dark ? COLORS.white : COLORS.greyscale900 }]}>
            Loading messages...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'bottom']}>
      {renderHeader()}
      
      <View style={styles.content}>
        {renderSearchBar()}
        {renderTabs()}

        {!showOtherUsers ? (
          filteredConversations.length > 0 ? (
            <FlatList
              data={filteredConversations}
              keyExtractor={(item) => item.id}
              renderItem={renderConversationItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          ) : renderEmptyState()
        ) : (
          filteredOtherUsers.length > 0 ? (
            <FlatList
              data={filteredOtherUsers}
              keyExtractor={(item) => item.id}
              renderItem={renderOtherUserItem}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
            />
          ) : renderEmptyState()
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  tabsContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 4,
    borderRadius: 12,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  activeTab: {
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  conversationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#10b981',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  messageContent: {
    flex: 1,
    marginRight: 8,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  coachBadge: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: 12,
    fontWeight: '500',
  },
  messagePreview: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  lastMessage: {
    fontSize: 14,
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: '#6366f1',
    borderRadius: 10,
    minWidth: 22,
    height: 22,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  userContent: {
    flex: 1,
    marginLeft: 12,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 4,
  },
  roleBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  userEmail: {
    fontSize: 13,
  },
  chatButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ede9fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366f1',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 16,
    fontWeight: '500',
  },
});
