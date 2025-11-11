import { apiClient, TokenManager, API_BASE_URL } from './api';
import { Platform } from 'react-native';

// Message Types based on backend response structure
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export interface Message {
  id: string;
  content: string;
  file_url?: string;
  file_type?: string;
  file_name?: string;
  file_size?: number;
  message_type?: string;
  sender_id: string;
  receiver_id: string;
  conversation_id?: string;
  is_read?: boolean;
  created_at: string;
  updated_at: string;
  sent_at?: string; // Backend uses sent_at instead of created_at for timestamp
  sender?: User;
  receiver?: User;
}

export interface Conversation {
  id: string;
  conversationId?: string;
  user1_id?: string;
  user2_id?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  lastMessage?: Message;
  last_message?: Message;
  lastMessageAt?: string;
  other_user_id: string;
  other_user: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
  };
  otherUser?: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
  };
  unread_count: number;
  unreadCount?: number;
}

export interface ConversationsResponse {
  conversations: Conversation[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface MessagesResponse {
  messages: Message[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface SendMessageRequest {
  content: string;
  receiverId: string;
  fileUrl?: string;
  fileType?: string;
}

// Message Service
export const messageService = {
  // Get all conversations for the current user
  async getConversations(): Promise<{ data: Conversation[] }> {
    try {
      console.log('Fetching conversations from API...');
      const response = await apiClient.get<ApiResponse<ConversationsResponse>>('/messages/conversations');
      console.log('Conversations API response:', response);
      
      if (response.success && response.data) {
        console.log('Parsed conversations result:', response.data);
        
        // Transform backend response to match UI expectations
        const transformedConversations = response.data.conversations.map(conv => ({
          ...conv,
          other_user_id: conv.otherUser?.id || conv.other_user_id,
          other_user: conv.otherUser || conv.other_user,
          unread_count: conv.unreadCount || conv.unread_count || 0,
          created_at: conv.createdAt || conv.created_at || new Date().toISOString(),
          updated_at: conv.lastMessageAt || conv.updated_at || conv.createdAt || conv.created_at || new Date().toISOString(),
          last_message: conv.lastMessage || conv.last_message
        }));
        
        console.log('Transformed conversations:', transformedConversations);
        return { data: transformedConversations };
      } else {
        throw new Error(response.message || 'Failed to fetch conversations');
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      // Return empty response instead of throwing
      return { data: [] };
    }
  },

  // Get total unread messages count
  async getUnreadCount(): Promise<number> {
    try {
      console.log('Fetching unread messages count...');
      const response = await this.getConversations();
      
      if (response.data && Array.isArray(response.data)) {
        const totalUnread = response.data.reduce((total, conv) => {
          return total + (conv.unread_count || 0);
        }, 0);
        
        console.log('Total unread messages:', totalUnread);
        return totalUnread;
      }
      
      return 0;
    } catch (error) {
      console.error('Error fetching unread count:', error);
      return 0;
    }
  },

  // Get messages for a specific conversation
  async getMessages(otherUserId: string, page: number = 1): Promise<{ data: Message[] }> {
    try {
      console.log(`Fetching messages with user ${otherUserId}, page ${page}...`);
      const response = await apiClient.get<ApiResponse<MessagesResponse>>(`/messages/conversation/${otherUserId}?page=${page}`);
      console.log('Messages API response:', response);
      
      if (response.success && response.data) {
        console.log('Parsed messages result:', response.data);
        return { data: response.data.messages };
      } else {
        throw new Error(response.message || 'Failed to fetch messages');
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
      // Return empty response instead of throwing
      return { data: [] };
    }
  },

  // Send a message - simplified file upload implementation
  async sendMessage(receiverId: string, content: string, fileUri?: string, fileName?: string, fileType?: string): Promise<{ data: Message }> {
    try {
      console.log('Sending message:', { receiverId, content, fileUri, fileName, fileType });

      // Handle file uploads
      if (fileUri) {
        console.log('Processing file upload...');

        // Use FormData approach like the working profile picture upload
        console.log('Creating FormData for file upload...');

        const formData = new FormData();
        
        // Add file to FormData (similar to profile upload)
        let processedUri = fileUri;
        if (Platform.OS === 'android' && fileUri.startsWith('file://')) {
          // Android file URI is already properly formatted
          processedUri = fileUri;
        } else if (Platform.OS === 'android' && !fileUri.startsWith('file://')) {
          // Add file:// prefix for Android if missing
          processedUri = `file://${fileUri}`;
        }
        
        const fileTypeToUse = fileType === 'image' ? 'image/jpeg' : (fileType || 'image/jpeg');
        
        // Ensure proper MIME type for PDFs
        let finalFileType = fileTypeToUse;
        if (fileName && fileName.toLowerCase().endsWith('.pdf')) {
          finalFileType = 'application/pdf';
        } else if (fileType === 'application/pdf') {
          finalFileType = 'application/pdf';
        }
        
        console.log('Final file config:', { uri: processedUri, type: finalFileType, name: fileName || 'upload.jpg' });
        
        formData.append('file', {
          uri: processedUri,
          type: finalFileType,
          name: fileName || 'upload.jpg',
        } as any);
        
        // Add other message data as regular fields
        formData.append('receiverId', receiverId);
        formData.append('content', content || '📎 Image');
        formData.append('messageType', 'file');

        console.log('Sending file as FormData...');
        
        // Debug: Check token before sending
        const token = await TokenManager.getToken();
        console.log('Auth token available:', !!token);
        console.log('Full API URL:', `${API_BASE_URL}/messages/send`);
        
        const response = await apiClient.postFormData<ApiResponse<Message>>('/messages/send', formData);
        console.log('File upload API response:', response);

        if (response.success && response.data) {
          return { data: response.data };
        } else {
          throw new Error(response.message || 'Failed to send message with file');
        }
      } else {
        // Regular text message without file
        const response = await apiClient.post<ApiResponse<Message>>('/messages/send', {
          receiverId,
          content,
          messageType: 'text'
        });
        console.log('Text message API response:', response);

        if (response.success && response.data) {
          return { data: response.data };
        } else {
          throw new Error(response.message || 'Failed to send message');
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);

      // Handle specific error types
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please check your network connection.');
      } else if (error.message?.includes('Network request failed')) {
        throw new Error('Network connection failed. Please check your internet connection and server availability.');
      } else if (error.message?.includes('TypeError')) {
        throw new Error('File upload failed. Please try again or check the file format.');
      }

      throw error;
    }
  },

  // Get coaches list (for message recipients) 
  async getCoaches(): Promise<{ data: User[] }> {
    return this.getOtherUsers('coach');
  },

  // Get other users based on role (coaches for clients, clients for coaches)
  async getOtherUsers(role: 'coach' | 'client'): Promise<{ data: User[] }> {
    try {
      console.log(`Fetching ${role}s from API...`);
      
      // Extract users of the specified role from existing conversations
      try {
        const conversationsResponse = await apiClient.get<ApiResponse<{conversations: any[]}>>('/messages/conversations');
        if (conversationsResponse.success && conversationsResponse.data?.conversations) {
          const users = conversationsResponse.data.conversations
            .map(conv => conv.otherUser)
            .filter(user => user && user.role === role)
            .filter((user, index, self) => 
              index === self.findIndex(u => u.id === user.id) // Remove duplicates
            );
          
          console.log(`Extracted ${role}s from conversations:`, users);
          return { data: users };
        }
      } catch (error) {
        console.error(`Failed to extract ${role}s from conversations:`, error);
      }
      
      // Fallback: Return empty array
      console.log(`No ${role}s available, returning empty list`);
      return { data: [] };
      
    } catch (error) {
      console.error(`Error fetching ${role}s:`, error);
      return { data: [] };
    }
  },

  // Note: Coaches endpoint (/users/role/coach) requires admin access and is not available for client users
  // Messaging works through existing conversations, so this endpoint is not needed for core functionality
  // If you need to create new conversations, implement a different approach (like direct user search or predefined coach assignments)

  // Mark message as read 
  async markMessageAsRead(messageId: string): Promise<ApiResponse<any>> {
    try {
      console.log(`Marking message ${messageId} as read...`);
      const response = await apiClient.patch<ApiResponse<any>>(`/messages/${messageId}/read`);
      console.log('Mark as read API response:', response);
      return response;
    } catch (error) {
      console.error('Error marking message as read:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      // Don't throw - this is not critical functionality, continue gracefully
      return { success: false, data: null, message: 'Failed to mark message as read' };
    }
  },

  // Mark multiple messages as read (for when opening a conversation)
  async markMessagesAsRead(messageIds: string[]): Promise<void> {
    try {
      console.log(`Marking ${messageIds.length} messages as read...`);
      console.log('Message IDs:', messageIds);
      
      const promises = messageIds.map(async (id) => {
        try {
          const result = await this.markMessageAsRead(id);
          console.log(`Message ${id} marked as read:`, result.success);
          return result;
        } catch (error) {
          console.error(`Failed to mark message ${id} as read:`, error);
          return { success: false, error };
        }
      });
      
      const results = await Promise.allSettled(promises);
      const successful = results.filter(r => r.status === 'fulfilled' && r.value.success).length;
      console.log(`Successfully marked ${successful}/${messageIds.length} messages as read`);
      
      if (successful > 0) {
        console.log('Some messages were marked as read, conversations should refresh automatically');
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
      // Don't throw - this is not critical functionality
    }
  },

  // Mark messages as read (legacy method - keeping for compatibility)
  async markAsRead(conversationId: string): Promise<ApiResponse<any>> {
    try {
      console.log(`Legacy markAsRead called for conversation ${conversationId}...`);
      // This method is deprecated as backend doesn't support conversation-level read receipts
      return { success: true, data: null, message: 'Legacy method - use markMessagesAsRead instead' };
    } catch (error) {
      console.error('Error in legacy markAsRead:', error);
      throw error;
    }
  }
};

export default messageService;
