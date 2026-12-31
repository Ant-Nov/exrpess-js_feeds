// Libs
import mongoose from "mongoose";

interface IUser {
  name: string;
  email: string;
  password: string;
  resetToken?: string | null;
  status: string;
  posts: mongoose.Types.Array<mongoose.Types.ObjectId>;
}

const userSchema = new mongoose.Schema<IUser>(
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
