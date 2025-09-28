const mongoose = require("mongoose");

const messageSchema = mongoose.Schema(
  {
    sender: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User",
      required: true
    },
    content: { 
      type: String, 
      trim: true,
      required: true
    },
    chat: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Chat",
      required: true
    },
    readBy: [{ 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User"
    }],
  },
  { timestamps: true }
);

// Custom validation for ObjectId references
messageSchema.pre('save', function(next) {
  // Validate sender ObjectId
  if (this.sender && !mongoose.Types.ObjectId.isValid(this.sender)) {
    return next(new Error('Invalid sender ObjectId'));
  }

  // Validate chat ObjectId
  if (this.chat && !mongoose.Types.ObjectId.isValid(this.chat)) {
    return next(new Error('Invalid chat ObjectId'));
  }

  // Validate readBy ObjectIds
  if (this.readBy && this.readBy.length > 0) {
    for (let i = 0; i < this.readBy.length; i++) {
      if (!mongoose.Types.ObjectId.isValid(this.readBy[i])) {
        return next(new Error(`Invalid readBy ObjectId at index ${i}`));
      }
    }
  }

  next();
});

const Message = mongoose.model("Message", messageSchema);
module.exports = Message;
