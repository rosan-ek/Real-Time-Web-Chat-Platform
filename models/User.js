const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true
    },
    password: {
      type: String,
      required: true
    },
    avatar: {
      type: String,
      default: 'https://via.placeholder.com/150'
    },
    status: {
      type: String,
      enum: ['online', 'offline', 'idle'],
      default: 'offline'
    },
    lastSeen: {
      type: Date,
      default: Date.now
    },
    rooms: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room'
    }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
