import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Send, 
  Paperclip, 
  Search, 
  MoreVertical, 
  ArrowLeft,
  User,
  MessageCircle
} from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import toast from 'react-hot-toast';
import { messagesAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const Messages = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth(); // Get current user info
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const [imageViewer, setImageViewer] = useState({ open: false, url: null, name: null, scale: 1 });
  const [showImageControls, setShowImageControls] = useState(true);

  // Get user info from URL params if coming from Users page
  const userId = searchParams.get('userId');
  const userName = searchParams.get('userName');

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    // If coming from Users page, auto-select the conversation
    if (userId && conversations.length > 0) {
      const existingConversation = conversations.find(
        conv => conv.otherUser.id === userId
      );
      
      if (existingConversation) {
        handleSelectConversation(existingConversation);
      } else {
        // Create new conversation if it doesn't exist
        const newConv = {
          otherUser: {
            id: userId,
            name: decodeURIComponent(userName || 'User'),
            email: '',
            role: 'client'
          },
          lastMessage: null,
          unreadCount: 0
        };
        setSelectedConversation(newConv);
        setMessages([]);
      }
    }
  }, [userId, userName, conversations]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await messagesAPI.getConversations();
      const responseData = response.data?.data || response.data || {};
      // The service returns { conversations: [], pagination: {} }
      const conversationsData = responseData.conversations || responseData || [];
      // Ensure we always have an array
      setConversations(Array.isArray(conversationsData) ? conversationsData : []);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast.error('Failed to load conversations');
      setConversations([]); // Ensure we set an empty array on error
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async (otherUserId) => {
    try {
      const response = await messagesAPI.getMessages(otherUserId);
      const responseData = response.data?.data || response.data || {};
      // The service returns { messages: [], conversationId, pagination: {} }
      const messagesData = responseData.messages || responseData || [];
      // Don't reverse - keep chronological order (oldest first, newest last)
      setMessages(Array.isArray(messagesData) ? messagesData : []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
      setMessages([]);
    }
  };

  const handleSelectConversation = async (conversation) => {
    setSelectedConversation(conversation);
    await fetchMessages(conversation.otherUser.id);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if ((!newMessage.trim() && !selectedFile) || !selectedConversation) return;

    // Store the message text before clearing it
    const messageText = newMessage.trim();

    // Create optimistic message for immediate UI update
    const optimisticMessage = {
      id: `temp-${Date.now()}`,
      content: messageText || (selectedFile ? `📎 ${selectedFile.name}` : ''),
      sender_id: user?.id,
      receiver_id: selectedConversation.otherUser.id,
      sent_at: new Date().toISOString(),
      message_type: selectedFile ? 'file' : 'text',
      is_read: false,
      file_name: selectedFile?.name || null,
      file_url: filePreview || null,
      sender: {
        id: user?.id,
        name: user?.name,
        role: user?.role
      }
    };

    try {
      setSending(true);
      
      // Add optimistic message immediately
      setMessages(prev => [...prev, optimisticMessage]);
      setNewMessage('');
      removeFile();

      // Prepare form data for file upload
      const formData = new FormData();
      formData.append('receiverId', selectedConversation.otherUser.id);
      formData.append('content', messageText || `Sent ${selectedFile ? 'a file' : 'a message'}`);
      formData.append('messageType', selectedFile ? 'file' : 'text');
      
      if (selectedFile) {
        formData.append('file', selectedFile);
      }

      const response = await messagesAPI.sendMessage(formData);
      
      console.log('Send message response:', response); // Debug log
      
      // Get the server message for the ID, but keep our optimistic data
      const serverMessage = response.data?.data?.message || response.data?.message || response.data?.data || response.data;
      console.log('Server message:', serverMessage); // Debug log
      
      if (serverMessage?.id) {
        // Only update the ID to the real server ID, keep everything else from optimistic
        setMessages(prev => prev.map(msg => 
          msg.id === optimisticMessage.id 
            ? { 
                ...msg, 
                id: serverMessage.id,
                file_url: serverMessage.file_url || serverMessage.fileUrl || msg.file_url, // Update with actual server file URL
                file_name: serverMessage.file_name || serverMessage.fileName || msg.file_name
              }
            : msg
        ));
      }
      
      // Update conversations list to show latest message
      await fetchConversations();
      
    } catch (error) {
      console.error('Error sending message:', error);
      // Remove optimistic message on error
      setMessages(prev => prev.filter(msg => msg.id !== optimisticMessage.id));
      toast.error('Failed to send message');
      // Restore the message text
      setNewMessage(messageText);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Only images (JPEG, PNG, GIF) and PDF files are allowed');
      return;
    }

    setSelectedFile(file);

    // Create preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target.result);
      reader.readAsDataURL(file);
    } else {
      setFilePreview(null);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openImageViewer = (url, name) => {
    setImageViewer({ open: true, url, name, scale: 1 });
    setShowImageControls(true);
  };

  const closeImageViewer = () => {
    setImageViewer(prev => ({ ...prev, open: false }));
  };

  const zoomIn = () => setImageViewer(prev => ({ ...prev, scale: Math.min(prev.scale + 0.2, 5) }));
  const zoomOut = () => setImageViewer(prev => ({ ...prev, scale: Math.max(prev.scale - 0.2, 0.2) }));
  const resetZoom = () => setImageViewer(prev => ({ ...prev, scale: 1 }));

  const downloadImage = () => {
    if (!imageViewer.url) return;
    const link = document.createElement('a');
    link.href = imageViewer.url;
    link.download = imageViewer.name || 'image';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Close on ESC
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && imageViewer.open) closeImageViewer();
      if (e.key === '+') zoomIn();
      if (e.key === '-') zoomOut();
      if (e.key.toLowerCase() === '0') resetZoom();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [imageViewer.open]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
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

  const filteredConversations = Array.isArray(conversations) 
    ? conversations.filter(conv =>
        conv.otherUser?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        conv.otherUser?.email?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  return (
    <div className="h-[calc(100vh-200px)] flex gap-6">
      {/* Fullscreen Lightbox */}
      {imageViewer.open && (
        <div
          className="fixed inset-0 z-50"
          onClick={closeImageViewer}
          style={{ background: 'rgba(0,0,0,0.9)' }}
        >
          {/* Controls */}
          {showImageControls && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white/90">
              <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); zoomOut(); }}>-</Button>
              <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); resetZoom(); }}>Reset</Button>
              <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); zoomIn(); }}>+</Button>
            </div>
          )}

          {/* Download button */}
          <div className="absolute top-4 right-4">
            <Button size="sm" onClick={(e) => { e.stopPropagation(); downloadImage(); }}>Download</Button>
          </div>

          {/* Image container */}
          <div
            className="w-full h-full flex items-center justify-center cursor-zoom-in"
            onWheel={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (e.deltaY < 0) zoomIn(); else zoomOut();
            }}
            onMouseMove={() => setShowImageControls(true)}
          >
            {imageViewer.url && (
              <img
                src={imageViewer.url}
                alt={imageViewer.name || 'Image'}
                onClick={(e) => e.stopPropagation()}
                style={{ transform: `scale(${imageViewer.scale})`, transformOrigin: 'center center' }}
                className="max-w-[95vw] max-h-[90vh] transition-transform duration-150"
              />
            )}
          </div>
        </div>
      )}
      {/* Conversations List */}
      <div className="w-1/3 min-w-[300px]">
        <Card className="h-full flex flex-col">
          <Card.Header>
            <div className="flex items-center justify-between">
              <Card.Title className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Conversations
              </Card.Title>
              {selectedConversation && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSelectedConversation(null);
                    setMessages([]);
                    navigate('/messages');
                  }}
                  className="lg:hidden"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
              )}
            </div>
            
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
          </Card.Header>
          
          <Card.Content className="flex-1 overflow-hidden p-0">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                <MessageCircle className="w-12 h-12 mb-4 opacity-50" />
                <p>No conversations found</p>
              </div>
            ) : (
              <div className="overflow-y-auto h-full">
                {filteredConversations.map((conversation) => (
                  <div
                    key={conversation.otherUser.id}
                    onClick={() => handleSelectConversation(conversation)}
                    className={`p-4 border-b border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                      selectedConversation?.otherUser.id === conversation.otherUser.id 
                        ? 'bg-blue-50 dark:bg-blue-900/30 border-l-4 border-l-blue-500' 
                        : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h3 className="font-medium text-gray-900 dark:text-white truncate">
                            {conversation.otherUser.name}
                          </h3>
                          {conversation.lastMessage && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {formatTime(conversation.lastMessage.created_at)}
                            </span>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                          {conversation.otherUser.role} • {conversation.otherUser.email}
                        </p>
                        
                        {conversation.lastMessage && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate mt-1">
                            {conversation.lastMessage.content}
                          </p>
                        )}
                      </div>
                      
                      {conversation.unreadCount > 0 && (
                        <div className="bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {conversation.unreadCount}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card.Content>
        </Card>
      </div>

      {/* Messages Area */}
      <div className="flex-1">
        <Card className="h-full flex flex-col">
          {selectedConversation ? (
            <>
              {/* Chat Header */}
              <Card.Header>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-300 dark:bg-gray-600 rounded-full flex items-center justify-center">
                      <User className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {selectedConversation.otherUser.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {selectedConversation.otherUser.role} • {selectedConversation.otherUser.email}
                      </p>
                    </div>
                  </div>
                  
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </Card.Header>

              {/* Messages */}
              <Card.Content className="flex-1 overflow-hidden p-0">
                <div className="h-full overflow-y-auto p-4 space-y-2 bg-gray-50 dark:bg-gray-800">
                  {messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full text-gray-500 dark:text-gray-400">
                      <div className="text-center">
                        <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No messages yet</p>
                        <p className="text-sm">Start a conversation with {selectedConversation.otherUser.name}</p>
                      </div>
                    </div>
                  ) : (
                    messages.map((message) => {
                      const isSentByMe = message.sender_id === user?.id;
                      const isImage = message.message_type === 'file' && (
                        /\.(jpg|jpeg|png|gif)$/i.test(message.file_name || '') || /\.(jpg|jpeg|png|gif)$/i.test(message.file_url || '')
                      );

                      if (isImage && message.file_url) {
                        return (
                          <div key={message.id} className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'} mb-3`}>
                            <button
                              type="button"
                              onClick={() => openImageViewer(message.file_url, message.file_name)}
                              className="block max-w-xs lg:max-w-md rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow transform hover:-translate-y-0.5 ring-1 ring-black/5 dark:ring-white/10 bg-white/5 backdrop-blur-sm"
                            >
                              <img
                                src={message.file_url}
                                alt={message.file_name || 'Image'}
                                className="max-w-full h-auto select-none"
                                style={{ maxHeight: '280px' }}
                              />
                            </button>
                          </div>
                        );
                      }

                      return (
                        <div key={message.id} className={`flex ${isSentByMe ? 'justify-end' : 'justify-start'} mb-3`}>
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm ${
                              isSentByMe
                                ? 'bg-purple-600 text-white rounded-br-md'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-bl-md'
                            }`}
                          >
                            {message.message_type === 'file' ? (
                              <div className="space-y-2">
                                <div className="flex items-center space-x-2">
                                  <Paperclip className="w-4 h-4" />
                                  {message.file_url ? (
                                    <a
                                      href={message.file_url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className={`text-sm underline ${isSentByMe ? 'text-white hover:text-purple-100' : 'text-blue-600 dark:text-blue-300 hover:opacity-80'}`}
                                    >
                                      {message.file_name || 'File attachment'}
                                    </a>
                                  ) : (
                                    <span className="text-sm">{message.file_name || 'File attachment'}</span>
                                  )}
                                </div>
                                {message.content && message.content !== `📎 ${message.file_name}` && (
                                  <p className="text-sm leading-relaxed">{message.content}</p>
                                )}
                              </div>
                            ) : (
                              <p className="text-sm leading-relaxed">{message.content}</p>
                            )}
                            <p className={`text-xs mt-2 ${
                              isSentByMe ? 'text-purple-100' : 'text-gray-500 dark:text-gray-400'
                            }`}>
                              {formatTime(message.sent_at || message.created_at)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </Card.Content>

              {/* Message Input */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                {/* File Preview */}
                {selectedFile && (
                  <div className="mb-3 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {filePreview ? (
                          <img 
                            src={filePreview} 
                            alt="Preview" 
                            className="w-12 h-12 object-cover rounded"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-gray-300 dark:bg-gray-600 rounded flex items-center justify-center">
                            <Paperclip className="w-6 h-6 text-gray-500" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={removeFile}
                        className="text-red-500 hover:text-red-700"
                      >
                        ✕
                      </Button>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept="image/*,.pdf"
                    onChange={handleFileSelect}
                  />
                  
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={sending}
                  >
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder={selectedFile ? "Add a caption..." : "Type a message..."}
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    disabled={sending}
                  />
                  
                  <Button
                    type="submit"
                    disabled={(!newMessage.trim() && !selectedFile) || sending}
                    size="sm"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </>
          ) : (
            <Card.Content className="flex-1 flex items-center justify-center">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <MessageCircle className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
                <p>Choose a conversation from the list to start messaging</p>
              </div>
            </Card.Content>
          )}
        </Card>
      </div>
    </div>
  );
};

export default Messages;
