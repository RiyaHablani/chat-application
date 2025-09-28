const mongoose = require("mongoose");

const chatModel = mongoose.Schema(
  {
    chatName: { 
      type: String, 
      trim: true,
      required: function() {
        return this.isGroupChat === true;
      }
    },
    isGroupChat: { type: Boolean, default: false },
    users: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    }],
    latestMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Message",
    },
    groupAdmin: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: function() {
        return this.isGroupChat === true;
      }
    },
  },
  { timestamps: true }
);

// Custom validation for chat requirements
chatModel.pre('save', function(next) {
  // Users array is required and must have at least 2 users
  if (!this.users || this.users.length < 2) {
    return next(new Error('Chat must have at least 2 users'));
  }

  if (this.isGroupChat === false) {
    // One-on-one chat must have exactly 2 users
    if (this.users.length !== 2) {
      return next(new Error('One-on-one chat must have exactly 2 users'));
    }
  } else {
    // Group chat must have at least 2 users
    if (this.users.length < 2) {
      return next(new Error('Group chat must have at least 2 users'));
    }
  }
  next();
});

const Chat = mongoose.model("Chat", chatModel);

module.exports = Chat;
