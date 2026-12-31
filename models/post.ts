// Libs
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    imageUrl: {
      type: String,
    },
    content: {
      type: String,
      required: true,
    },
    creator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true
  }
);

export const Post = mongoose.model('Post', productSchema);

export interface PostResponse extends Omit<mongoose.InferSchemaType<typeof productSchema>, 'createdAt'> {
  _id: mongoose.Types.ObjectId;
  createdAt: string;
};