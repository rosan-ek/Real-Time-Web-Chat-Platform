import React, { useState, useEffect, useRef } from 'react';
import './ChatWindow.css';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { FiSend, FiMoreVertical } from 'react-icons/fi';

const ChatWindow = ({ room }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [activeUsers, setActiveUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const socket = getSocket();
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!socket || !room) return;

    // Receive messages
    const handleReceiveMessage = (data) => {
      setMessages(prev => [...prev, {
        id: Math.random(),
        content: data.message,
        sender: data.sender,
        senderName: data.senderName,
        avatar: data.avatar,
        timestamp: data.timestamp
      }]);
    };

    // Active users
    const handleActiveUsers = (data) => {
      setActiveUsers(data.activeUsers);
    };

    // User typing
    const handleUserTyping = (data) => {
      setTypingUsers(prev => [...new Set([...prev, data.username])]);
    };

    // User stop typing
    const handleUserStopTyping = (data) => {
      setTypingUsers(prev => prev.filter(u => u !== data.username));
    };

    socket.on('receive-message', handleReceiveMessage);
    socket.on('active-users', handleActiveUsers);
    socket.on('user-typing', handleUserTyping);
    socket.on('user-stop-typing', handleUserStopTyping);

    return () => {
      socket.off('receive-message', handleReceiveMessage);
      socket.off('active-users', handleActiveUsers);
      socket.off('user-typing', handleUserTyping);
      socket.off('user-stop-typing', handleUserStopTyping);
    };
  }, [socket, room]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !socket) return;

    socket.emit('send-message', {
      roomId: room._id,
      message: newMessage,
      sender: user.id,
      senderName: user.username,
      avatar: user.avatar
    });

    setMessages(prev => [...prev, {
      id: Math.random(),
      content: newMessage,
      sender: user.id,
      senderName: user.username,
      avatar: user.avatar,
      timestamp: new Date()
    }]);

    setNewMessage('');
    socket.emit('user-stop-typing', { roomId: room._id, username: user.username });
  };

  const handleTyping = () => {
    if (!socket) return;
    socket.emit('user-typing', { roomId: room._id, username: user.username });
  };

  if (!room) {
    return <div className="chat-window empty">Select a room to start chatting</div>;
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="room-info">
          <h2>{room.name}</h2>
          <p className="room-description">{room.description}</p>
        </div>
        <div className="active-users-count">
          {activeUsers.length} online
        </div>
      </div>

      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="no-messages">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className="message">
              <img src={msg.avatar} alt={msg.senderName} className="avatar" />
              <div className="message-content">
                <div className="message-header">
                  <strong>{msg.senderName}</strong>
                  <span className="timestamp">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="message-text">{msg.content}</p>
              </div>
            </div>
          ))
        )}
        {typingUsers.length > 0 && (
          <div className="typing-indicator">
            <p>{typingUsers.join(', ')} is typing...</p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-input-form">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => {
            setNewMessage(e.target.value);
            handleTyping();
          }}
          placeholder="Type a message..."
          className="message-input"
        />
        <button type="submit" className="send-btn">
          <FiSend />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;
