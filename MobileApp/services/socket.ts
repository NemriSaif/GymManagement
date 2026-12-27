import { io, Socket } from 'socket.io-client';
import { SERVER_URL, TokenManager } from './api';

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

const RECONNECT_BASE_DELAY_MS = 1000;
const RECONNECT_MAX_DELAY_MS = 30000;
// Random share taken off each wait, so that dropped clients do not return together
const RECONNECT_JITTER_RATIO = 0.3;
// A drop sooner than this after connecting counts as another failure in a row
const STABLE_CONNECTION_MS = 10000;

class SocketService {
  private socket: Socket | null = null;
  private isConnected = false;
  private reconnectTimer?: ReturnType<typeof setTimeout>;
  private failuresInARow = 0;
  private connectedAt = 0;

  // Event listeners
  private messageListeners: ((message: Message) => void)[] = [];
  private typingListeners: ((data: { userId: string; userName: string; isTyping: boolean }) => void)[] = [];
  private connectionListeners: ((connected: boolean) => void)[] = [];
  private userOnlineListeners: ((data: { userId: string; userName: string }) => void)[] = [];

  private setupSocketListeners() {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('Socket connected:', this.socket?.id);
      this.isConnected = true;
      this.connectedAt = Date.now();
      this.notifyConnectionListeners(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      this.isConnected = false;
      this.notifyConnectionListeners(false);

      if (Date.now() - this.connectedAt >= STABLE_CONNECTION_MS) {
        this.failuresInARow = 0;
      }
      // The library retries every other lost connection itself
      if (reason === 'io server disconnect') {
        this.reconnectWithBackoff();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      this.isConnected = false;
      this.notifyConnectionListeners(false);

      // A refused handshake leaves the socket inactive, and the library does not retry it
      if (!this.socket?.active) {
        this.reconnectWithBackoff();
      }
    });

    // Message events
    this.socket.on('newMessage', (message: Message) => {
      this.notifyMessageListeners(message);
    });

    // Typing events
    this.socket.on('typing', (data) => {
      this.notifyTypingListeners(data);
    });

    this.socket.on('stopTyping', (data) => {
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

  private reconnectWithBackoff() {
    const backoff = Math.min(RECONNECT_BASE_DELAY_MS * 2 ** this.failuresInARow, RECONNECT_MAX_DELAY_MS);
    const jitter = Math.random() * RECONNECT_JITTER_RATIO * backoff;
    this.failuresInARow += 1;
    this.reconnectTimer = setTimeout(() => this.socket?.connect(), backoff - jitter);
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
    this.disconnect();
    console.log(`🔌 Socket.IO connecting to: ${SERVER_URL}`);
    this.socket = io(SERVER_URL, {
      // Runs on every connection attempt, so a reconnect sends the current token
      auth: (sendCredentials) => {
        TokenManager.getToken().then((token) => sendCredentials({ token }));
      },
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true,
    });
    this.setupSocketListeners();
  }

  disconnect() {
    clearTimeout(this.reconnectTimer);
    this.failuresInARow = 0;
    this.socket?.disconnect();
    this.socket = null;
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

  get socketId() {
    return this.socket?.id;
  }
}

// Create singleton instance
export const socketService = new SocketService();
export default socketService;