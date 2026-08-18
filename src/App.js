import React, { useState, useEffect } from 'react';
import './App.css';
import Auth from './components/Auth';
import ChatWindow from './components/ChatWindow';
import RoomList from './components/RoomList';
import { useAuth } from './context/AuthContext';
import { AuthProvider } from './context/AuthContext';
import { connectSocket, disconnectSocket } from './services/socket';
import { FiLogOut, FiUser } from 'react-icons/fi';

const AppContent = () => {
  const { user, token, logout, loading } = useAuth();
  const [selectedRoom, setSelectedRoom] = useState(null);

  useEffect(() => {
    if (token && !loading) {
      connectSocket(token);
    }

    return () => {
      if (!loading) {
        disconnectSocket();
      }
    };
  }, [token, loading]);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user || !token) {
    return <Auth />;
  }

  const handleLogout = async () => {
    logout();
    disconnectSocket();
  };

  return (
    <div className="app-container">
      <div className="app-header">
        <h1>💬 Real-Time Chat</h1>
        <div className="user-section">
          <div className="user-info">
            <FiUser />
            <span>{user.username}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout}>
            <FiLogOut /> Logout
          </button>
        </div>
      </div>

      <div className="app-body">
        <div className="rooms-panel">
          <RoomList onSelectRoom={setSelectedRoom} currentRoom={selectedRoom} />
        </div>
        <div className="chat-panel">
          <ChatWindow room={selectedRoom} />
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
