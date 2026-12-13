// Libs
import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    resetToken: String,
    password: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: 'New'
    },
    posts: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Post',
    }]
  },
);

export const User = mongoose.model('User', userSchema);
