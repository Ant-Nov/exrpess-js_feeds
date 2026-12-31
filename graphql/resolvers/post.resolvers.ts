// Libs
import z from "zod";
import { GraphQLError } from "graphql";

// Models
import { Post } from "../../models/post.ts";
import { User } from "../../models/user.ts";

// Utils
import { isAuthenticatedApollo } from "../../utils/is-authenticated-apollo.ts";
import { removeFile } from "../../utils/remove-file.ts";

// Types
import type { MutationResolvers, QueryResolvers } from "../types.generated.ts";

const PostEdit = z.object({
  title: z
    .string().min(5, 'Title should contain at least 5 characters.'),
  content: z
    .string().min(5, 'Content should contain at least 5 characters.'),
});

const PostCreate = PostEdit.extend({
  imageUrl: z.string().nonempty('Image can\'t be empty'),
});

const POSTS_PER_PAGE = 2;

export const postResolvers: { Query: QueryResolvers; Mutation: MutationResolvers } = {
  Query: {
    getPosts: async (parent, { page }, ctx) => {
      isAuthenticatedApollo(ctx);

      const filter = { creator: ctx.userId };
      const totalItems = await Post.find(filter).countDocuments();
    
      const posts = await Post.find(filter).populate('creator')
        .sort({ createdAt: -1 })
        .skip(((page || 1) - 1) * POSTS_PER_PAGE)
        .limit(POSTS_PER_PAGE)
        .lean();
    
      return { posts: posts.map(item => ({ ...item, createdAt: item.createdAt.toISOString() })), totalItems };
    },
    getPost: async (parent, { id }, ctx) => {
      isAuthenticatedApollo(ctx);

      const post = await Post.findById(id).lean().populate('creator');

      if (!post) {
        throw new GraphQLError('Post doesn\'t exist.', { extensions: { statusCode: 400 }});
      }

      return { ...post, createdAt: post.createdAt.toISOString() };
    }
  },
  Mutation: {
    createPost: async (parent, { input: { title, content, imageUrl }}, ctx) => {
      isAuthenticatedApollo(ctx);

      const validation = PostCreate.safeParse({ title, content, imageUrl });

      if (!validation?.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');

        throw new GraphQLError(errors, { extensions: { statusCode: 400 }});
      }

      const userId = ctx.userId;
      const post = new Post({ title, content, imageUrl, creator: userId });
      
      (await post.save()).populate('creator');
    
      const user = await User.findById(userId);
    
      if (user) {
        user.posts.push(post._id);
        await user.save();
      }

      return { message: 'Post has been successfully created.' };
    },
    editPost: async (parent, { id, input: { title, content, imageUrl }}, ctx) => {
      isAuthenticatedApollo(ctx);

      const validation = PostEdit.safeParse({ title, content });

      if (!validation?.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');

        throw new GraphQLError(errors, { extensions: { statusCode: 400 }});
      }

      const existingPost = await Post.findOne({ _id: id });

      if (!existingPost) {
        throw new GraphQLError('Post doesn\'t exist.', { extensions: { statusCode: 404 }});
      }

      if (existingPost.creator.toString() !== ctx.userId?.toString()) {
        throw new GraphQLError('This post belongs to another user.', { extensions: { statusCode: 403 }});
      }

      existingPost.title = title;
      existingPost.content = content;

      if (imageUrl) {
        console.log('existingPost.imageUrl: ', existingPost.imageUrl)

        await removeFile(existingPost.imageUrl);
        existingPost.imageUrl = imageUrl;
      }

      await existingPost.save({ validateBeforeSave: true });

      return { message: 'Post has been successfully updated.' };
    },
    deletePost: async (parent, { id }, ctx) => {
      isAuthenticatedApollo(ctx);

      const post = await Post.findById(id);

      if (!post) {
        throw new GraphQLError('Post doesn\'t exist.', { extensions: { statusCode: 404 }});
      }

      if (post.creator.toString() !== ctx.userId?.toString()) {
        throw new GraphQLError('This post belongs to another user.', { extensions: { statusCode: 403 }});
      }

      const user = await User.findById(ctx.userId);

      if (!user) {
        throw new GraphQLError('Not authorized.', { extensions: { statusCode: 401 }});
      }

      await post.deleteOne();

      user.posts.pull(id);
      await user.save();
      await removeFile(post.imageUrl);

      return { message: 'Post has been deleted' };
    },
  },
};
