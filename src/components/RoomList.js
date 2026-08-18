import React, { useState, useEffect } from 'react';
import './RoomList.css';
import { roomService } from '../services/api';
import { getSocket } from '../services/socket';
import { useAuth } from '../context/AuthContext';
import { FiPlus } from 'react-icons/fi';

const RoomList = ({ onSelectRoom, currentRoom }) => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRoom, setNewRoom] = useState({
    name: '',
    description: '',
    isPrivate: false
  });
  const socket = getSocket();
  const { user } = useAuth();

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const { data } = await roomService.getRooms();
      setRooms(data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
      setLoading(false);
    }
  };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!newRoom.name.trim()) return;

    try {
      const { data } = await roomService.createRoom(
        newRoom.name,
        newRoom.description,
        newRoom.isPrivate
      );
      setRooms(prev => [data.room, ...prev]);
      setNewRoom({ name: '', description: '', isPrivate: false });
      setShowCreateModal(false);

      // Join the newly created room
      if (socket) {
        socket.emit('join-room', {
          roomId: data.room._id,
          userId: user.id,
          username: user.username
        });
      }
    } catch (error) {
      console.error('Failed to create room:', error);
    }
  };

  const handleSelectRoom = async (room) => {
    onSelectRoom(room);

    // Join room via socket
    if (socket) {
      socket.emit('join-room', {
        roomId: room._id,
        userId: user.id,
        username: user.username
      });
    }

    // Join room via API
    try {
      await roomService.joinRoom(room._id);
    } catch (error) {
      console.error('Failed to join room:', error);
    }
  };

  if (loading) {
    return <div className="room-list loading">Loading rooms...</div>;
  }

  return (
    <div className="room-list">
      <div className="room-list-header">
        <h2>Rooms</h2>
        <button
          className="create-room-btn"
          onClick={() => setShowCreateModal(true)}
          title="Create Room"
        >
          <FiPlus />
        </button>
      </div>

      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Room</h3>
            <form onSubmit={handleCreateRoom}>
              <div className="form-group">
                <label>Room Name</label>
                <input
                  type="text"
                  value={newRoom.name}
                  onChange={(e) => setNewRoom(prev => ({ ...prev, name: e.target.value }))}
                  required
                  placeholder="Enter room name"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={newRoom.description}
                  onChange={(e) => setNewRoom(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Enter room description"
                  rows="3"
                />
              </div>
              <div className="form-group checkbox">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={newRoom.isPrivate}
                  onChange={(e) => setNewRoom(prev => ({ ...prev, isPrivate: e.target.checked }))}
                />
                <label htmlFor="isPrivate">Private Room</label>
              </div>
              <button type="submit" className="modal-submit-btn">Create Room</button>
              <button
                type="button"
                className="modal-cancel-btn"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="rooms-container">
        {rooms.length === 0 ? (
          <div className="no-rooms">No rooms available</div>
        ) : (
          rooms.map(room => (
            <div
              key={room._id}
              className={`room-item ${currentRoom?._id === room._id ? 'active' : ''}`}
              onClick={() => handleSelectRoom(room)}
            >
              <div className="room-avatar">
                <img src={room.avatar} alt={room.name} />
              </div>
              <div className="room-details">
                <h4>{room.name}</h4>
                <p className="room-desc">{room.description || 'No description'}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RoomList;
