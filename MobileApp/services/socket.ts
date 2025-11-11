import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Message {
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
  sent_at?: string;
  sender?: User;
  receiver?: User;
}

class SocketService {
  private socket: Socket | null = null;
  private user: User | null = null;
  private isConnected = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;

  // Event listeners
  private messageListeners: ((message: Message) => void)[] = [];
  private typingListeners: ((data: { userId: string; userName: string; isTyping: boolean }) => void)[] = [];
  private connectionListeners: ((connected: boolean) => void)[] = [];
  private userOnlineListeners: ((data: { userId: string; userName: string }) => void)[] = [];

  constructor() {
    this.setupSocketConnection();
  }

  private async setupSocketConnection() {
    try {
      // Get auth token
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.log('No auth token found, skipping socket connection');
        return;
      }

      // Get user data
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        this.user = JSON.parse(userData);
      }

      // Create socket connection
      console.log(`🔌 Socket.IO connecting to: ${API_BASE_URL}`);
      this.socket = io(API_BASE_URL, {
        auth: {
          token: token
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true,
      });

      this.setupSocketListeners();
      this.connect();

    } catch (error) {
      console.error('Failed to setup socket connection:', error);
    }
  }

  private setupSocketListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.notifyConnectionListeners(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.isConnected = false;
      this.notifyConnectionListeners(false);

      // Auto reconnect if not manually disconnected
      if (reason === 'io server disconnect' || reason === 'io client disconnect') {
        this.attemptReconnect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
      this.notifyConnectionListeners(false);
      this.attemptReconnect();
    });

    // Message events
    this.socket.on('messageReceived', (message: Message) => {
      console.log('New message received via socket:', message);
      this.notifyMessageListeners(message);
    });

    // Typing events
    this.socket.on('typing', (data) => {
      console.log('Typing event received:', data);
      this.notifyTypingListeners(data);
    });

    this.socket.on('stopTyping', (data) => {
      console.log('Stop typing event received:', data);
      this.notifyTypingListeners({ ...data, isTyping: false });
    });

    // User online/offline events
    this.socket.on('userOnline', (data) => {
      console.log('User came online:', data);
      this.notifyUserOnlineListeners(data);
    });

    this.socket.on('userOffline', (data) => {
      console.log('User went offline:', data);
    });

    // Error handling
    this.socket.on('messageError', (error) => {
      console.error('Socket message error:', error);
    });
  }

  private attemptReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.log('Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);

    console.log(`Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);

    setTimeout(() => {
      if (!this.isConnected) {
        this.connect();
      }
    }, delay);
  }

  private notifyMessageListeners(message: Message) {
    this.messageListeners.forEach(listener => {
      try {
        listener(message);
      } catch (error) {
        console.error('Error in message listener:', error);
      }
    });
  }

  private notifyTypingListeners(data: { userId: string; userName: string; isTyping: boolean }) {
    this.typingListeners.forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error('Error in typing listener:', error);
      }
    });
  }

  private notifyConnectionListeners(connected: boolean) {
    this.connectionListeners.forEach(listener => {
      try {
        listener(connected);
      } catch (error) {
        console.error('Error in connection listener:', error);
      }
    });
  }

  private notifyUserOnlineListeners(data: { userId: string; userName: string }) {
    this.userOnlineListeners.forEach(listener => {
      try {
        listener(data);
      } catch (error) {
        console.error('Error in user online listener:', error);
      }
    });
  }

  // Public methods
  connect() {
    if (this.socket && !this.isConnected) {
      this.socket.connect();
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.isConnected = false;
      this.notifyConnectionListeners(false);
    }
  }

  // Send message via socket
  sendMessage(data: {
    receiverId: string;
    content: string;
    messageType?: string;
    fileUrl?: string;
    fileName?: string;
    fileSize?: number;
  }) {
    if (!this.socket || !this.isConnected) {
      console.warn('Socket not connected, cannot send message');
      return false;
    }

    console.log('Sending message via socket:', data);
    this.socket.emit('sendMessage', data);
    return true;
  }

  // Typing indicators
  startTyping(data: { receiverId: string }) {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing', data);
    }
  }

  stopTyping(data: { receiverId: string }) {
    if (this.socket && this.isConnected) {
      this.socket.emit('stopTyping', data);
    }
  }

  // Mark messages as read
  markAsRead(data: { messageIds: string[] }) {
    if (this.socket && this.isConnected) {
      this.socket.emit('markAsRead', data);
    }
  }

  // Event listener registration
  onMessage(listener: (message: Message) => void) {
    this.messageListeners.push(listener);
    return () => {
      const index = this.messageListeners.indexOf(listener);
      if (index > -1) {
        this.messageListeners.splice(index, 1);
      }
    };
  }

  onTyping(listener: (data: { userId: string; userName: string; isTyping: boolean }) => void) {
    this.typingListeners.push(listener);
    return () => {
      const index = this.typingListeners.indexOf(listener);
      if (index > -1) {
        this.typingListeners.splice(index, 1);
      }
    };
  }

  onConnection(listener: (connected: boolean) => void) {
    this.connectionListeners.push(listener);
    return () => {
      const index = this.connectionListeners.indexOf(listener);
      if (index > -1) {
        this.connectionListeners.splice(index, 1);
      }
    };
  }

  onUserOnline(listener: (data: { userId: string; userName: string }) => void) {
    this.userOnlineListeners.push(listener);
    return () => {
      const index = this.userOnlineListeners.indexOf(listener);
      if (index > -1) {
        this.userOnlineListeners.splice(index, 1);
      }
    };
  }

  // Getters
  get isSocketConnected() {
    return this.isConnected;
  }

  get currentUser() {
    return this.user;
  }

  get socketId() {
    return this.socket?.id;
  }
}

// Create singleton instance
export const socketService = new SocketService();
export default socketService;