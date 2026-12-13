// Libs
import { validationResult } from "express-validator";

// Models
import { Post } from "../models/post.js";
import { User } from "../models/user.js";

// Utils
import { removeFile } from "../utils/remove-file.js";
import { getIO } from "../utils/socket.js";

const POSTS_PER_PAGE = 2;

export const getPosts = async (req, res, next) => {
  const page = req.query.page;

  const filter = { creator: req.userId };
  const totalItems = await Post.find(filter).countDocuments();

  const posts = await Post.find(filter).populate('creator')
    .sort({ createdAt: -1 })
    .skip((page - 1) * POSTS_PER_PAGE)
    .limit(POSTS_PER_PAGE);

  res.status(200).json({ posts, totalItems });
}

export const createPost = async (req, res, next) => {
  const imageUrl = req.file && `images/${req.file.filename}`;
  const result = validationResult(req);
  const validationErrors = result.errors?.map(obj => obj.msg);

  if (!imageUrl) {
    validationErrors.push('Attached file is not an image or empty.');
  }

  if (validationErrors?.length) {
    return res.status(400).json({
      message: validationErrors.join(', ') || 'Something went wrong'
    });
  }

  const title = req.body?.title;
  const content = req.body?.content;

  const post = new Post({ title, content, imageUrl, creator: req.userId });

  (await post.save()).populate('creator');

  const user = await User.findById(req.userId);

  if (user) {
    user.posts.push(post._id);
    await user.save();
  }

  getIO().emit('post', post);

  res.status(201).json({
    message: 'Post has been successfully created.',
  });
}

export const getPost = async (req, res, next) => {
  const id = req.params?.id;
  const post = await Post.findById(id).populate('creator');

  if (!post) {
    return res.status(404).json({
      message: 'Post doesn\'t exist.'
    });
  }

  res.status(200).json({ post });
}

export const editPost = async (req, res, next) => {
  const id = req.params?.id;
  const body = req.body;
  const imageUrl = req.file && `images/${req.file.filename}`;

  const existingPost = await Post.findOne({ _id: id });

  if (!existingPost) {
    return res.status(404).json({
      message: 'Post doesn\'t exist.'
    });
  }

  if (existingPost.creator.toString() !== req.userId?.toString()) {
    return res.status(403).json({
      message: 'This post belongs to another user.'
    });
  }

  existingPost.title = body.title;
  existingPost.content = body.content;

  if (imageUrl) {
    await removeFile(existingPost.imageUrl);
    existingPost.imageUrl = imageUrl;
  }

  const newPost = await existingPost.save({ validateBeforeSave: true });

  getIO().emit('post', newPost);

  res.status(200).json({ message: 'Post has been successfully updated' });
}

export const deletePost = async (req, res, next) => {
  const id = req.params?.id;
  const post = await Post.findById(id);

  if (!post) {
    return res.status(404).json({
      message: 'Post doesn\'t exist.'
    });
  }

  if (post.creator.toString() !== req.userId?.toString()) {
    return res.status(403).json({
      message: 'This post belongs to another user.'
    });
  }

  await post.deleteOne();

  const user = await User.findById(req.userId);

  if (user) {
    user.posts.pull(id);
    await user.save();
  }

  await removeFile(post.imageUrl);

  getIO().emit('post', id);

  res.status(200).json({ message: 'Post has been deleted' });
}
