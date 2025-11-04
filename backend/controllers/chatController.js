import { GoogleGenerativeAI } from "@google/generative-ai";
import { createChat, getUserChats, getMessages, addMessage } from "../db/queries.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const createNewChat = async (req, res) => {
  try {
    const { title } = req.body;
    const chat = await createChat(req.user.id, title || "New Chat");
    res.status(201).json({ 
      message: "Chat created successfully", 
      chat: chat 
    });
  } catch (err) {
    console.error('Create chat error:', err);
    res.status(500).json({ message: "Failed to create chat", error: err.message });
  }
};

export const getAllChats = async (req, res) => {
  try {
    const chats = await getUserChats(req.user.id);
    res.json({ chats: chats || [] });
  } catch (err) {
    console.error('Get chats error:', err);
    res.status(500).json({ message: "Failed to fetch chats", error: err.message });
  }
};

export const getChatMessages = async (req, res) => {
  try {
    const { chatId } = req.params;
    const userId = req.user.id;
    
    // First verify the chat belongs to the user
    const userChats = await getUserChats(userId);
    const chat = userChats.find(c => c.id === parseInt(chatId));
    
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }
    
    const messages = await getMessages(chatId);
    res.json({ 
      chat: chat,
      messages: messages || [] 
    });
  } catch (err) {
    console.error('Get messages error:', err);
    res.status(500).json({ message: "Failed to fetch messages", error: err.message });
  }
};

export const sendMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { message } = req.body;
    const userId = req.user.id;

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message content is required" });
    }

    // Verify chat belongs to user
    const userChats = await getUserChats(userId);
    const chat = userChats.find(c => c.id === parseInt(chatId));
    
    if (!chat) {
      return res.status(404).json({ message: "Chat not found" });
    }

    // Add user message
    await addMessage(chatId, userId, message.trim());

    // Generate AI response
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(message);
    const aiReply = result.response.text();

    // Add AI message
    await addMessage(chatId, null, aiReply);

    // Return all messages for this chat
    const messages = await getMessages(chatId);
    
    res.status(200).json({ 
      message: "Message sent successfully",
      messages: messages || []
    });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ message: "Failed to send message", error: err.message });
  }
};
