import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth Services
export const authService = {
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }),
  
  login: (email, password) =>
    api.post('/auth/login', { email, password }),
  
  logout: () =>
    api.post('/auth/logout')
};

// Room Services
export const roomService = {
  createRoom: (name, description, isPrivate) =>
    api.post('/rooms/create', { name, description, isPrivate }),
  
  getRooms: () =>
    api.get('/rooms'),
  
  getRoomMessages: (roomId, page = 1) =>
    api.get(`/rooms/${roomId}/messages`, { params: { page } }),
  
  joinRoom: (roomId) =>
    api.post(`/rooms/${roomId}/join`),
  
  leaveRoom: (roomId) =>
    api.post(`/rooms/${roomId}/leave`)
};

// Message Services
export const messageService = {
  sendMessage: (content, roomId) =>
    api.post('/messages/send', { content, roomId }),
  
  editMessage: (messageId, content) =>
    api.put(`/messages/${messageId}`, { content }),
  
  deleteMessage: (messageId) =>
    api.delete(`/messages/${messageId}`)
};

export default api;
