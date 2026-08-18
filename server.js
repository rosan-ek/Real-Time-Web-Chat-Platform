require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');

const connectDB = require('./config/database');
const authRoutes = require('./routes/authRoutes');
const roomRoutes = require('./routes/roomRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/messages', messageRoutes);

// Socket.io Events
const onlineUsers = new Map();

io.on('connection', (socket) => {
  console.log('New user connected:', socket.id);

  // User joins a room
  socket.on('join-room', (data) => {
    const { roomId, userId, username } = data;
    socket.join(roomId);

    if (!onlineUsers.has(roomId)) {
      onlineUsers.set(roomId, new Set());
    }
    onlineUsers.get(roomId).add(userId);

    // Notify others
    io.to(roomId).emit('user-joined', {
      userId,
      username,
      message: `${username} joined the chat`
    });

    // Send active users list
    const activeUsers = Array.from(onlineUsers.get(roomId) || []);
    io.to(roomId).emit('active-users', { activeUsers });
  });

  // User sends a message
  socket.on('send-message', (data) => {
    const { roomId, message, sender, senderName, avatar } = data;

    io.to(roomId).emit('receive-message', {
      message,
      sender,
      senderName,
      avatar,
      timestamp: new Date()
    });
  });

  // User typing
  socket.on('user-typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user-typing', { username });
  });

  // User stops typing
  socket.on('user-stop-typing', (data) => {
    const { roomId, username } = data;
    socket.to(roomId).emit('user-stop-typing', { username });
  });

  // User leaves a room
  socket.on('leave-room', (data) => {
    const { roomId, userId, username } = data;
    socket.leave(roomId);

    if (onlineUsers.has(roomId)) {
      onlineUsers.get(roomId).delete(userId);
    }

    io.to(roomId).emit('user-left', {
      userId,
      username,
      message: `${username} left the chat`
    });

    const activeUsers = Array.from(onlineUsers.get(roomId) || []);
    io.to(roomId).emit('active-users', { activeUsers });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);

    // Clean up
    for (const [roomId, users] of onlineUsers.entries()) {
      if (users.has(socket.id)) {
        users.delete(socket.id);
      }
    }
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
