const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      maxlength: 30
    },

    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    // Users who should receive this message
    recipients: {
      type: [String],
      default: []
    },

    // Users who have actually received this message
    deliveredTo: {
      type: [String],
      default: []
    },

    // Users who have actually read/viewed this message
    readBy: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Message", messageSchema);