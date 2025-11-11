import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Dimensions,
  Modal,
  Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeProvider';
import { COLORS, FONTS, icons } from '../../constants';
import { messageService, Message } from '../../services/messages';
import { useAuth } from '../../contexts/AuthContext';
import { router, useLocalSearchParams, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import MessageAttachment from '../../components/MessageAttachment';
import socketService from '../../services/socket';

const { width, height } = Dimensions.get('window');

export default function ChatScreen() {
  const { dark, colors } = useTheme();
  const { user } = useAuth();
  const params = useLocalSearchParams();
  const { id: otherUserId, name: otherUserName, role: otherUserRole } = params;

  // Ensure parameters are strings
  const userId = Array.isArray(otherUserId) ? otherUserId[0] : otherUserId?.toString() || '';
  const userName = Array.isArray(otherUserName) ? otherUserName[0] : otherUserName?.toString() || 'Chat';
  const userRole = Array.isArray(otherUserRole) ? otherUserRole[0] : otherUserRole?.toString() || 'User';

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [imageViewerVisible, setImageViewerVisible] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    loadMessages();
  }, [userId]);

  // Socket connection and message listeners
  useEffect(() => {
    // Listen for socket connection status
    const unsubscribeConnection = socketService.onConnection((connected) => {
      console.log('Socket connection status changed:', connected);
      setSocketConnected(connected);
    });

    // Listen for new messages
    const unsubscribeMessages = socketService.onMessage((message) => {
      console.log('New message received:', message);

      // Check if message belongs to current conversation
      const isCurrentConversation =
        (message.sender_id === user?.id && message.receiver_id === userId) ||
        (message.sender_id === userId && message.receiver_id === user?.id);

      if (isCurrentConversation) {
        setMessages(prev => {
          // Check if message already exists (prevent duplicates)
          const existingIndex = prev.findIndex(m => m.id === message.id);
          if (existingIndex > -1) {
            console.log('Message already exists, skipping:', message.id);
            return prev;
          }

          // Check for optimistic message to replace (same content, same sender, within last 5 seconds)
          const optimisticIndex = prev.findIndex(m =>
            m.id.startsWith('temp_') &&
            m.content === message.content &&
            m.sender_id === message.sender_id &&
            m.receiver_id === message.receiver_id &&
            Math.abs(new Date(m.sent_at).getTime() - new Date(message.sent_at || message.created_at).getTime()) < 5000
          );

          if (optimisticIndex > -1) {
            // Replace optimistic message with real message
            const updatedMessages = [...prev];
            updatedMessages[optimisticIndex] = message;
            console.log('Replaced optimistic message with real message:', message.id);
            return updatedMessages;
          }

          // Add new message
          const updatedMessages = [...prev, message];
          // Sort messages chronologically
          return updatedMessages.sort((a, b) => {
            const dateA = new Date(a.sent_at || a.created_at).getTime();
            const dateB = new Date(b.sent_at || b.created_at).getTime();
            return dateA - dateB;
          });
        });

        // Auto scroll to bottom when new message arrives
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    });

    return () => {
      unsubscribeConnection();
      unsubscribeMessages();
    };
  }, [userId]);

  // Refresh messages when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadMessages();
    }, [userId])
  );

  useEffect(() => {
    // Auto scroll to bottom when new messages arrive
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const response = await messageService.getMessages(userId);

      if (response.data) {
        // Sort messages chronologically (oldest first)
        const sortedMessages = response.data.sort((a, b) => {
          const dateA = new Date(a.sent_at || a.created_at).getTime();
          const dateB = new Date(b.sent_at || b.created_at).getTime();
          return dateA - dateB;
        });

        setMessages(sortedMessages);

        // Mark messages as read
        const unreadMessageIds = sortedMessages
          .filter(msg => !msg.is_read && msg.sender_id !== user?.id)
          .map(msg => msg.id);
        
        if (unreadMessageIds.length > 0) {
          console.log(`Marking ${unreadMessageIds.length} messages as read`);
          await messageService.markMessagesAsRead(unreadMessageIds);
          console.log('Messages marked as read successfully');
        }
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      Alert.alert('Error', 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (fileUri?: string, fileName?: string, fileType?: string) => {
    if ((!messageText.trim() && !fileUri) || sending) return;

    // Use actual message text, or empty string for file-only messages
    const messageContent = messageText.trim();
    setMessageText('');

    try {
      setSending(true);

      let response;

      if (fileUri) {
        // For file uploads, ensure we have content (required by backend)
        const finalContent = messageContent || (fileType?.startsWith('image/') ? '📎 Image' : '📎 File');
        
        response = await messageService.sendMessage(
          userId,
          finalContent,
          fileUri,
          fileName,
          fileType
        );
      } else {
        // Regular text message - try socket first, fallback to REST
        if (socketConnected) {
          console.log('Sending message via socket');

          // Create optimistic message for immediate UI update
          const optimisticMessage = {
            id: `temp_${Date.now()}`,
            content: messageContent,
            sender_id: user?.id || '',
            receiver_id: userId,
            message_type: 'text',
            is_read: false,
            sent_at: new Date().toISOString(),
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };

          // Add optimistic message to state immediately
          setMessages(prev => {
            const updatedMessages = [...prev, optimisticMessage];
            return updatedMessages.sort((a, b) => {
              const dateA = new Date(a.sent_at || a.created_at).getTime();
              const dateB = new Date(b.sent_at || b.created_at).getTime();
              return dateA - dateB;
            });
          });

          // Auto scroll to bottom
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 100);

          const socketSuccess = socketService.sendMessage({
            receiverId: userId,
            content: messageContent,
            messageType: 'text'
          });

          if (socketSuccess) {
            console.log('Message sent via socket successfully');
            return;
          } else {
            console.log('Socket send failed, removing optimistic message and falling back to REST API');
            // Remove optimistic message if socket failed
            setMessages(prev => prev.filter(m => m.id !== optimisticMessage.id));
          }
        }

        // Fallback to REST API
        response = await messageService.sendMessage(
          userId,
          messageContent
        );
      }

      if (response?.data) {
        console.log('Message sent successfully:', response.data);

        // Validate that file messages have server URLs
        if (fileUri && !response.data?.message?.file_url) {
          console.error('Backend did not return file_url for uploaded file');
          Alert.alert('Upload Error', 'File was not uploaded properly. Please try again.');
          return;
        }

        // Ensure the message has required properties
        const newMessage = {
          ...response.data.message,
          id: response.data.message.id || `temp_${Date.now()}`, // Fallback ID if missing
          sent_at: response.data.message.sent_at || response.data.message.created_at || new Date().toISOString(),
          sender_id: response.data.message.sender_id || user?.id || '',
          receiver_id: response.data.message.receiver_id || userId,
          content: response.data.message.content || messageContent,
          is_read: response.data.message.is_read || false,
          message_type: fileUri ? 'file' : 'text',
          file_url: response.data.message.file_url, // Only use server URL, never local path
          file_name: response.data.message.file_name || fileName,
          file_type: response.data.message.file_type || fileType
        };

        console.log('Adding message to state:', newMessage);
        setMessages(prev => {
          const updatedMessages = [...prev, newMessage];
          // Sort messages chronologically
          return updatedMessages.sort((a, b) => {
            const dateA = new Date(a.sent_at || a.created_at).getTime();
            const dateB = new Date(b.sent_at || b.created_at).getTime();
            return dateA - dateB;
          });
        });

        // Auto scroll to bottom after sending
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      } else {
        console.log('No data in response:', response);
      }

    } catch (error) {
      console.error('Error sending message:', error);

      // Show more specific error messages
      let errorMessage = 'Failed to send message';
      if (error.message) {
        if (error.message.includes('Network request failed')) {
          errorMessage = 'Network connection failed. Please check your internet connection.';
        } else if (error.message.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else if (error.message.includes('File does not exist')) {
          errorMessage = 'File not found. Please select the image again.';
        } else {
          errorMessage = error.message;
        }
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setSending(false);
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert('Permission required', 'Permission to access camera roll is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,  // Disable cropping
        quality: 1.0,  // Full quality (100%)
        // Remove aspect ratio constraint for full size
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        await sendMessage(asset.uri, asset.fileName || 'image.jpg', asset.type || 'image/jpeg');
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const asset = result.assets[0];
        console.log('Document picked:', {
          name: asset.name,
          mimeType: asset.mimeType,
          uri: asset.uri,
          size: asset.size
        });

        // Better file type detection
        let fileType = asset.mimeType;
        if (!fileType || fileType === 'application/octet-stream') {
          // Try to determine from file extension
          const fileName = asset.name || '';
          if (fileName.toLowerCase().endsWith('.pdf')) {
            fileType = 'application/pdf';
          } else if (fileName.toLowerCase().match(/\.(jpg|jpeg|png|gif|webp)$/)) {
            fileType = 'image/jpeg'; // Default to jpeg for images
          }
        }

        console.log('Final file type:', fileType);
        await sendMessage(asset.uri, asset.name, fileType);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const openImageViewer = (imageUrl: string) => {
    setSelectedImageUrl(imageUrl);
    setImageViewerVisible(true);
  };

  const closeImageViewer = () => {
    setImageViewerVisible(false);
    setSelectedImageUrl(null);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString('en-US', {
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.sender_id === user?.id;

    // Helper function to check if file is an office document
    const isOfficeDocument = (mimeType: string, filename: string = '') => {
      return mimeType.includes('excel') ||
             mimeType.includes('sheet') ||
             mimeType.includes('word') ||
             mimeType.includes('doc') ||
             mimeType.includes('powerpoint') ||
             mimeType.includes('presentation') ||
             filename.toLowerCase().endsWith('.xlsx') ||
             filename.toLowerCase().endsWith('.xls') ||
             filename.toLowerCase().endsWith('.docx') ||
             filename.toLowerCase().endsWith('.doc') ||
             filename.toLowerCase().endsWith('.pptx') ||
             filename.toLowerCase().endsWith('.ppt');
    };

    // Check if message bubble should be rendered (has text content or non-image/PDF/office attachments)
    const hasAttachmentContent = item.content && item.content.startsWith('📎');
    const hasRealTextContent = item.content && item.content.trim().length > 0 && !hasAttachmentContent;
    const hasNonMediaAttachments = item.file_url && (() => {
      const mimeType = item.file_type || 'application/octet-stream';
      const filename = item.file_name || '';

      // Check if it's actually an image by MIME type or extension
      const isActuallyImage = mimeType.startsWith('image/') ||
                             mimeType === 'image' ||
                             /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filename);

      const isNonMedia = !isActuallyImage &&
             !mimeType.includes('pdf') &&
             !isOfficeDocument(mimeType, filename);

      return isNonMedia;
    })();
    const shouldShowBubble = hasRealTextContent || hasNonMediaAttachments;

    // Check if message has media attachments (images, PDFs, office docs)
    const hasMediaAttachments = item.file_url && (() => {
      const mimeType = item.file_type || 'application/octet-stream';
      const filename = item.file_name || '';
      return mimeType.startsWith('image/') ||
             mimeType.includes('pdf') ||
             isOfficeDocument(mimeType, filename);
    })();

    // For images, we want to show them as standalone elements
    const hasImageAttachment = item.file_url && (() => {
      const mimeType = item.file_type || 'application/octet-stream';
      const filename = item.file_name || '';

      // More robust image detection
      const isImage = mimeType.startsWith('image/') ||
                     mimeType === 'image' ||  // Handle incomplete MIME types
                     /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(filename);

      return isImage;
    })();

    return (
      <View style={[
        styles.messageContainer,
        isOwnMessage ? styles.ownMessageContainer : styles.otherMessageContainer
      ]}>
        {/* Message bubble - only show if there's text content or non-media attachments */}
        {shouldShowBubble && (
          <View style={[
            styles.messageBubble,
            isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble
          ]}>
            {/* Message content - exclude auto-generated attachment content */}
            {item.content && !item.content.startsWith('📎') && (
              <Text style={[
                styles.messageText,
                { color: isOwnMessage ? '#fff' : colors.text }
              ]}>
                {item.content}
              </Text>
            )}

            {/* Non-image, non-PDF, and non-office document attachments only */}
            {hasNonMediaAttachments && item.file_url && (
              <MessageAttachment
                attachment={{
                  filename: item.file_name || 'Attachment',
                  fileUrl: item.file_url,
                  fileSize: item.file_size || 0,
                  mimeType: item.file_type || 'application/octet-stream',
                }}
                isOwner={isOwnMessage}
                onPress={undefined} // Let the component handle the opening
              />
            )}

            <Text style={[
              styles.messageTime,
              { color: isOwnMessage ? 'rgba(255,255,255,0.7)' : '#666' }
            ]}>
              {formatTime(item.sent_at || item.created_at)}
            </Text>
          </View>
        )}

        {/* Image attachments as standalone elements (no bubble, no timestamp) */}
        {hasImageAttachment && item.file_url && (
          <View style={[
            styles.standaloneImageContainer,
            isOwnMessage ? styles.ownStandaloneImage : styles.otherStandaloneImage
          ]}>
            <MessageAttachment
              attachment={{
                filename: item.file_name || 'Attachment',
                fileUrl: item.file_url,
                fileSize: item.file_size || 0,
                mimeType: item.file_type || 'application/octet-stream',
              }}
              isOwner={isOwnMessage}
              onPress={() => {
                openImageViewer(item.file_url!);
              }}
            />
          </View>
        )}

        {/* PDF and Office document attachments outside the bubble */}
        {hasMediaAttachments && !hasImageAttachment && item.file_url && (
          <MessageAttachment
            attachment={{
              filename: item.file_name || 'Attachment',
              fileUrl: item.file_url,
              fileSize: item.file_size || 0,
              mimeType: item.file_type || 'application/octet-stream',
            }}
            isOwner={isOwnMessage}
            onPress={undefined} // Let the component handle the opening
          />
        )}
      </View>
    );
  };

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: colors.background }]}>
      <TouchableOpacity
        onPress={() => router.back()}
        style={styles.backButton}
      >
        <MaterialIcons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      <View style={styles.headerInfo}>
        <Text style={[styles.headerName, { color: colors.text }]}>
          {userName}
        </Text>
        <View style={styles.headerStatusRow}>
          <Text style={[styles.headerRole, { color: '#666' }]}>
            {userRole}
          </Text>
          <View style={styles.connectionIndicator}>
            <View style={[styles.connectionDot, { backgroundColor: socketConnected ? '#4CAF50' : '#FF5722' }]} />
            <Text style={[styles.connectionText, { color: socketConnected ? '#4CAF50' : '#FF5722' }]}>
              {socketConnected ? 'Online' : 'Offline'}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right', 'bottom']}>
        {renderHeader()}
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: '#666' }]}>
            Loading messages...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top', 'left', 'right', 'bottom']}>
      {renderHeader()}

      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          renderItem={renderMessage}
          style={styles.messagesList}
          contentContainerStyle={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        <View style={[styles.inputContainer, { backgroundColor: colors.background }]}>
          <TouchableOpacity
            onPress={pickImage}
            style={styles.attachButton}
            disabled={sending}
          >
            <Ionicons name="image" size={24} color={colors.primary} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={pickDocument}
            style={styles.attachButton}
            disabled={sending}
          >
            <Ionicons name="document" size={24} color={colors.primary} />
          </TouchableOpacity>

          <TextInput
            style={[
              styles.textInput,
              {
                backgroundColor: '#f0f0f0',
                color: colors.text,
                borderColor: '#ddd'
              }
            ]}
            placeholder="Type a message..."
            placeholderTextColor="#666"
            value={messageText}
            onChangeText={setMessageText}
            multiline
            maxLength={1000}
          />

          <TouchableOpacity
            onPress={() => sendMessage()}
            style={[styles.sendButton, { backgroundColor: colors.primary }]}
            disabled={sending || (!messageText.trim() && !uploadingFile)}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={20} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Image Viewer Modal */}
      <Modal
        visible={imageViewerVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={closeImageViewer}
      >
        <View style={styles.imageViewerContainer}>
          <Pressable style={styles.imageViewerBackdrop} onPress={closeImageViewer}>
            <TouchableOpacity style={styles.closeButton} onPress={closeImageViewer}>
              <Ionicons name="close" size={30} color="#fff" />
            </TouchableOpacity>
            
            {selectedImageUrl && (
              <Image
                source={{ uri: selectedImageUrl }}
                style={styles.fullSizeImage}
                resizeMode="contain"
                onError={(error) => {
                  console.error('Full-size image load error:', error.nativeEvent.error);
                  Alert.alert('Error', 'Failed to load image');
                  closeImageViewer();
                }}
              />
            )}
          </Pressable>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  backButton: {
    marginRight: 16,
    padding: 4,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerRole: {
    fontSize: 14,
    marginTop: 2,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  messagesList: {
    flex: 1,
  },
  messagesContainer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  messageContainer: {
    marginBottom: 12,
    maxWidth: width * 0.8,
  },
  ownMessageContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  otherMessageContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  messageBubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    maxWidth: width * 0.75,
  },
  ownMessageBubble: {
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 4,
  },
  otherMessageBubble: {
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 20,
  },
  messageTime: {
    fontSize: 12,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  fileContainer: {
    marginBottom: 8,
  },
  imageContainer: {
    marginBottom: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  messageImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  fileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 8,
  },
  fileName: {
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  fileDetails: {
    flex: 1,
    marginLeft: 8,
    marginRight: 8,
  },
  fileSize: {
    fontSize: 12,
    marginTop: 2,
  },
  attachmentsContainer: {
    marginTop: 8,
  },
  imageAttachmentsContainer: {
    marginTop: 8,
    width: '100%',
  },
  myImageAttachments: {
    alignItems: 'flex-end',
    paddingLeft: 60, // Space for avatar
  },
  theirImageAttachments: {
    alignItems: 'flex-start',
    paddingRight: 60, // Space for alignment
  },
  inlineFileContainer: {
    marginBottom: 8,
  },
  inlineFileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
  },
  inlineFileDetails: {
    flex: 1,
    marginLeft: 8,
  },
  inlineFileName: {
    fontSize: 14,
    fontWeight: '500',
  },
  inlineFileSize: {
    fontSize: 12,
    marginTop: 2,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12, // Extra bottom padding for safe area
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  attachButton: {
    padding: 8,
    marginRight: 8,
    borderRadius: 20,
  },
  textInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  imageViewerContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageViewerBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    height: '100%',
  },
  closeButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    padding: 10,
  },
  fullSizeImage: {
    width: width * 0.9,
    height: height * 0.7,
    borderRadius: 10,
  },
  standaloneImageContainer: {
    marginVertical: 4,
    alignSelf: 'flex-start',
  },
  ownStandaloneImage: {
    alignSelf: 'flex-end',
  },
  otherStandaloneImage: {
    alignSelf: 'flex-start',
  },
  headerStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  connectionIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  connectionDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
  },
  connectionText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
