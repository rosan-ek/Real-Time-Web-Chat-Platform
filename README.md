# Real-Time Web Chat Platform

A modern, scalable real-time chat application built with Node.js, Express, Socket.io, React.js, and MongoDB.

## 🎯 Features

- **Real-time Messaging**: Instant message delivery using WebSocket (Socket.io)
- **User Authentication**: Secure JWT-based authentication with bcrypt password hashing
- **Chat Rooms**: Create, join, and manage multiple chat rooms
- **Active Users**: See who's online in each room
- **Typing Indicators**: Real-time display of who's typing
- **Message Management**: Edit and delete your messages
- **User Status**: Online/offline status tracking
- **Responsive Design**: Mobile-friendly interface

## 📁 Project Structure

```
real/
├── server/                 # Backend
│   ├── config/            # Configuration files
│   │   └── database.js    # MongoDB connection
│   ├── models/            # Database schemas
│   │   ├── User.js
│   │   ├── Message.js
│   │   └── Room.js
│   ├── controllers/       # Business logic
│   │   ├── authController.js
│   │   ├── roomController.js
│   │   └── messageController.js
│   ├── middleware/        # Express middleware
│   │   └── auth.js       # JWT authentication
│   ├── routes/           # API routes
│   │   ├── authRoutes.js
│   │   ├── roomRoutes.js
│   │   └── messageRoutes.js
│   ├── server.js         # Express & Socket.io server
│   ├── package.json
│   └── .env.example
│
└── client/               # Frontend (React)
    ├── src/
    │   ├── components/   # React components
    │   │   ├── Auth.js
    │   │   ├── ChatWindow.js
    │   │   └── RoomList.js
    │   ├── services/     # API & Socket services
    │   │   ├── api.js
    │   │   └── socket.js
    │   ├── context/      # React Context
    │   │   └── AuthContext.js
    │   ├── App.js        # Main component
    │   ├── index.js      # Entry point
    │   └── index.css
    ├── public/
    │   └── index.html
    └── package.json
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance like MongoDB Atlas)
- npm or yarn

### Backend Setup

1. **Navigate to server directory**
   ```bash
   cd server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and update:
   ```
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/realtime-chat
   JWT_SECRET=your_jwt_secret_key_here
   NODE_ENV=development
   ```

4. **Start MongoDB**
   ```bash
   # If using local MongoDB
   mongod
   
   # Or use MongoDB Atlas (cloud)
   # Update MONGODB_URI in .env with your connection string
   ```

5. **Start the server**
   ```bash
   # Development with auto-reload
   npm run dev
   
   # Or production
   npm start
   ```

   Server will run on `http://localhost:5000`

### Frontend Setup

1. **Navigate to client directory**
   ```bash
   cd client
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables** (optional)
   ```bash
   cp .env.example .env.local
   ```
   
   Default settings connect to `http://localhost:5000`

4. **Start the React app**
   ```bash
   npm start
   ```

   App will open on `http://localhost:3000`

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Rooms
- `GET /api/rooms` - Get all public rooms
- `POST /api/rooms/create` - Create new room
- `GET /api/rooms/:roomId/messages` - Get room messages (paginated)
- `POST /api/rooms/:roomId/join` - Join a room
- `POST /api/rooms/:roomId/leave` - Leave a room

### Messages
- `POST /api/messages/send` - Send a message
- `PUT /api/messages/:messageId` - Edit a message
- `DELETE /api/messages/:messageId` - Delete a message

## 🔌 Socket.io Events

### Client → Server
- `join-room` - Join a chat room
- `leave-room` - Leave a chat room
- `send-message` - Send a message
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing

### Server → Client
- `receive-message` - New message received
- `user-joined` - User joined the room
- `user-left` - User left the room
- `active-users` - List of active users in room
- `user-typing` - User is typing
- `user-stop-typing` - User stopped typing

## 🔐 Authentication Flow

1. User registers with username, email, and password
2. Password is hashed with bcrypt
3. JWT token is generated and stored in localStorage
4. Token is sent with each API request in Authorization header
5. Token is also used for Socket.io authentication

## 💾 Database Schema

### User
```javascript
{
  username: String (unique, required),
  email: String (unique, required),
  password: String (hashed),
  avatar: String,
  status: String (online/offline/idle),
  lastSeen: Date,
  rooms: [ObjectId],
  timestamps: true
}
```

### Room
```javascript
{
  name: String (unique, required),
  description: String,
  creator: ObjectId,
  members: [ObjectId],
  isPrivate: Boolean,
  avatar: String,
  lastMessage: ObjectId,
  timestamps: true
}
```

### Message
```javascript
{
  content: String (required),
  sender: ObjectId,
  room: ObjectId,
  timestamp: Date,
  isEdited: Boolean,
  editedAt: Date,
  attachments: [String],
  timestamps: true
}
```

## 🎨 Features Details

### Real-time Updates
- Messages appear instantly across all connected clients
- Typing indicators show when users are composing
- User list updates as users join/leave

### User Management
- JWT tokens expire after 7 days
- User status (online/offline/idle) is tracked
- Last seen timestamp is recorded

### Room Management
- Public rooms visible to all users
- Private rooms (in development)
- Room descriptions for better organization

## 🛠️ Development Tips

### Enable Debug Logging
```bash
# Server
DEBUG=* npm run dev

# Client
REACT_APP_DEBUG=true npm start
```

### Test API Endpoints
Use Postman or similar tool:
```
Base URL: http://localhost:5000/api
Headers: { "Authorization": "Bearer YOUR_TOKEN" }
```

## 🚀 Deployment

### Backend (Heroku/Railway/Render)
```bash
# Create Procfile
echo "web: node server.js" > server/Procfile

# Deploy with MongoDB Atlas URI
```

### Frontend (Vercel/Netlify)
```bash
npm run build

# Deploy the build folder
```

## 🐛 Troubleshooting

### WebSocket Connection Issues
- Check if server is running on correct port
- Ensure CORS is properly configured
- Check browser console for errors

### MongoDB Connection Issues
- Verify MongoDB is running
- Check connection string in .env
- Ensure database credentials are correct

### CORS Errors
- Update `origin` in Socket.io configuration
- Ensure client URL is whitelisted in server CORS settings

## 📚 Technology Stack

- **Backend**: Node.js, Express.js, Socket.io
- **Database**: MongoDB, Mongoose
- **Frontend**: React.js, React Router
- **Authentication**: JWT, bcryptjs
- **Real-time**: Socket.io
- **HTTP Client**: Axios
- **Icons**: react-icons

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Feel free to submit issues and pull requests.

## 👨‍💻 Author

Created as a full-stack web development example.

---

**Happy Chatting! 💬**
