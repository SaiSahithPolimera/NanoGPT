import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../src/context/AuthContext'
import { useChat } from '../src/context/ChatContext'

const Chat = () => {
  const navigate = useNavigate()
  const { isAuthenticated, logout } = useAuth()
  const { chats, currentChat, messages, loading, fetchAllChats, createNewChat, fetchChatMessages, sendMessage } = useChat()
  const [messageInput, setMessageInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    fetchAllChats().catch(err => setError('Failed to load chats'))
  }, [isAuthenticated, navigate, fetchAllChats])

  const handleNewChat = async () => {
    try {
      setError('')
      const chat = await createNewChat()
      if (chat) {
        setMessageInput('')
      }
    } catch (err) {
      setError('Failed to create new chat')
    }
  }

  const handleSelectChat = async (chat) => {
    if (!chat || !chat.id) {
      setError('Invalid chat selected');
      return;
    }
    
    try {
      setError('')
      await fetchChatMessages(chat.id)
    } catch (err) {
      setError('Failed to load chat messages')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!messageInput.trim() || !currentChat || sending) return

    const userMessage = messageInput.trim()
    setMessageInput('')
    setSending(true)
    setError('')

    try {
      await sendMessage(currentChat.id, userMessage)
    } catch (error) {
      setError('Failed to send message')
      setMessageInput(userMessage) // Restore message on error
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(e)
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-black mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div className="w-80 border-r-2 border-black flex flex-col bg-gray-50">
        {/* Header */}
        <div className="p-4 border-b-2 border-black">
          <h1 className="text-2xl font-bold text-black mb-4">NanoGPT</h1>
          <button
            onClick={handleNewChat}
            disabled={loading}
            className="w-full bg-black hover:bg-gray-800 text-white font-bold py-3 px-4 rounded disabled:opacity-50 transition-colors"
          >
            {loading ? 'Creating...' : '+ New Chat'}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="p-3 mx-4 mt-2 bg-red-100 border border-red-400 text-red-700 text-sm rounded">
            {error}
            <button 
              onClick={() => setError('')}
              className="float-right text-red-500 hover:text-red-700"
            >
              ×
            </button>
          </div>
        )}

        {/* Chat History */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && (!chats || chats.length === 0) ? (
            <div className="text-center text-gray-600 py-8">
              <div className="animate-pulse">Loading chats...</div>
            </div>
          ) : (!chats || chats.length === 0) ? (
            <div className="text-center text-gray-600 py-8">
              <p>No chats yet</p>
              <p className="text-sm mt-2">Create your first chat to get started!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {chats.map((chat) => {
                // Add safety check
                if (!chat || !chat.id) {
                  console.warn('Invalid chat object:', chat);
                  return null;
                }
                
                return (
                  <button
                    key={chat.id}
                    onClick={() => handleSelectChat(chat)}
                    disabled={loading}
                    className={`w-full text-left p-3 rounded border-2 transition-all disabled:opacity-50 ${
                      currentChat?.id === chat.id
                        ? 'border-black bg-white shadow-sm'
                        : 'border-gray-300 hover:border-black hover:bg-white'
                    }`}
                  >
                    <p className="font-semibold text-black truncate text-sm">
                      {chat.title || 'Untitled Chat'}
                    </p>
                    <p className="text-gray-600 text-xs mt-1">
                      {chat.created_at ? new Date(chat.created_at).toLocaleDateString() : 'Unknown date'} 
                      {chat.created_at ? ` at ${new Date(chat.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Logout Button */}
        <div className="p-4 border-t-2 border-black">
          <button
            onClick={logout}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentChat ? (
          <>
            {/* Chat Header */}
            <div className="border-b-2 border-black p-6 bg-white">
              <h2 className="text-2xl font-bold text-black">
                {currentChat.title || 'Chat'}
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                Created on {new Date(currentChat.created_at).toLocaleDateString()}
              </p>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
              {loading && (!messages || messages.length === 0) ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black mx-auto mb-2"></div>
                    <p className="text-gray-600">Loading messages...</p>
                  </div>
                </div>
              ) : (!messages || messages.length === 0) ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <p className="text-gray-600 text-lg mb-2">No messages yet</p>
                    <p className="text-gray-500 text-sm">Start chatting to see your conversation here!</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6 max-w-4xl mx-auto">
                  {messages.map((msg, idx) => (
                    <div
                      key={msg.id || idx}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`flex items-start space-x-3 max-w-[80%]`}>
                        {/* Avatar */}
                        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                          msg.sender === 'user' 
                            ? 'bg-black order-2' 
                            : 'bg-blue-600'
                        }`}>
                          {msg.sender === 'user' ? 'U' : 'AI'}
                        </div>
                        
                        {/* Message Content */}
                        <div className={`flex flex-col ${msg.sender === 'user' ? 'order-1' : ''}`}>
                          <div
                            className={`px-4 py-3 rounded-lg border-2 ${
                              msg.sender === 'user'
                                ? 'border-black bg-black text-white'
                                : 'border-gray-300 bg-white text-black'
                            }`}
                          >
                            <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
                          <p className={`text-xs mt-1 text-gray-500 ${
                            msg.sender === 'user' ? 'text-right' : 'text-left'
                          }`}>
                            {new Date(msg.created_at).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Typing indicator */}
                  {sending && (
                    <div className="flex justify-start">
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
                          AI
                        </div>
                        <div className="border-2 border-gray-300 bg-white px-4 py-3 rounded-lg">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Message Input */}
            <div className="border-t-2 border-black p-6 bg-white">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <textarea
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
                  disabled={sending}
                  rows={1}
                  className="flex-1 px-4 py-3 border-2 border-black focus:outline-none focus:bg-gray-100 resize-none min-h-[44px] max-h-32 disabled:opacity-50"
                  style={{
                    height: 'auto',
                    minHeight: '44px'
                  }}
                  onInput={(e) => {
                    e.target.style.height = 'auto'
                    e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
                  }}
                />
                <button
                  type="submit"
                  disabled={sending || !messageInput.trim()}
                  className="bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 rounded disabled:opacity-50 disabled:cursor-not-allowed transition-all min-w-[100px]"
                >
                  {sending ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Sending
                    </div>
                  ) : (
                    'Send'
                  )}
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Welcome to NanoGPT!</h3>
              <p className="text-gray-600 text-lg mb-4">Select a chat from the sidebar or create a new one to get started</p>
              <button
                onClick={handleNewChat}
                disabled={loading}
                className="bg-black hover:bg-gray-800 text-white font-bold py-3 px-6 rounded disabled:opacity-50 transition-colors"
              >
                {loading ? 'Creating...' : 'Start New Chat'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Chat