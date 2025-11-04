import { createContext, useContext, useState, useCallback } from 'react';

const ChatContext = createContext(null);

export const useChat = () => {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
};

export const ChatProvider = ({ children }) => {
  const [chats, setChats] = useState([]);
  const [currentChat, setCurrentChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000';

  const getAuthHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`,
  });

  const fetchAllChats = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/chats`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched chats:', data);
      
      // Handle both possible response formats
      const chatList = data.chats || data || [];
      setChats(Array.isArray(chatList) ? chatList : []);
    } catch (error) {
      console.error('Error fetching chats:', error);
      setChats([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  const createNewChat = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/chats`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ title: `Chat ${new Date().toLocaleDateString()}` }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Created chat:', data);
      
      // Handle response format
      const newChat = data.chat || data;
      if (newChat && newChat.id) {
        setCurrentChat(newChat);
        setMessages([]);
        setChats(prevChats => [newChat, ...prevChats]);
        return newChat;
      } else {
        throw new Error('Invalid chat data received');
      }
    } catch (error) {
      console.error('Error creating chat:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  const fetchChatMessages = useCallback(async (chatId) => {
    if (!chatId) {
      console.error('No chatId provided');
      return;
    }
    
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/chats/${chatId}`, {
        method: 'GET',
        headers: getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Fetched messages:', data);
      
      // Handle response format
      const chat = data.chat || null;
      const messageList = data.messages || data || [];
      
      if (chat && chat.id) {
        setCurrentChat(chat);
      }
      setMessages(Array.isArray(messageList) ? messageList : []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  const sendMessage = useCallback(async (chatId, messageContent) => {
    if (!chatId || !messageContent?.trim()) {
      throw new Error('Chat ID and message content are required');
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/chats/${chatId}`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ message: messageContent.trim() }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('Sent message response:', data);
      
      // Handle response format
      const messageList = data.messages || [];
      setMessages(Array.isArray(messageList) ? messageList : []);
      return data;
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  }, [API_BASE_URL]);

  const value = {
    chats,
    currentChat,
    messages,
    loading,
    fetchAllChats,
    createNewChat,
    fetchChatMessages,
    sendMessage,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
};
