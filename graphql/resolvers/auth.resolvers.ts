// Libs
import * as argon2 from 'argon2';
import { GraphQLError } from "graphql";
import jwt from 'jsonwebtoken';
import * as z from "zod";

// Shared
import { JWT_TOKEN_SECRET, JWT_EXPIRES_IN } from "../../shared/env.ts";

// Models
import { User } from "../../models/user.ts";

// Types
import type { MutationResolvers } from '../types.generated.ts';

const Login = z.object({
  password: z
    .string().min(8, 'Password should contain at least 8 characters')
    .regex(/^[a-zA-Z0-9]+$/, 'Password must be alphanumeric'),
  email: z.email(),
});

const Signup = Login.extend({
  name: z.string().min(2, 'Name should contain at least 2 characters')
});

export const authResolvers: { Mutation: MutationResolvers }  = {
  Mutation: {
    login: async (parent, { email, password }) => {
      const validation = Login.safeParse({ email, password });

      if (!validation?.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');

        throw new GraphQLError(errors, { extensions: { statusCode: 400 }});
      }

      const user = await User.findOne({ email });
      
      if (!user) {
        throw new GraphQLError('User with this email doesn\'t exist.', { extensions: { statusCode: 401 }});
      }

      const { password: validPassword } = validation.data;
    
      const isTheSamePassword = await argon2.verify(user.password, validPassword);
    
      if (!isTheSamePassword) {
        throw new GraphQLError('Invalid password.', { extensions: { statusCode: 401 }});
      }
    
      const token = jwt.sign(
        {
          userId: user._id,
        },
        JWT_TOKEN_SECRET,
        {
          expiresIn: JWT_EXPIRES_IN,
        }
      );
      
      return { message: 'User has been successfully logged in.', userId: user._id.toString(), token };
    },
    signup: async (parent, { name, email, password }) => {
      const validation = Signup.safeParse({ name, email, password });

        if (!validation?.success) {
        const errors = validation.error.issues.map(e => e.message).join(', ');

        throw new GraphQLError(errors || 'Something went wrong', { extensions: { statusCode: 400 }});
      }

      const { password: validPassword } = validation.data;

      const passwordHash = await argon2.hash(validPassword);
      const newUser = new User({ name, email, password: passwordHash, posts: [] });

      await newUser.save();

      return { message: 'User has been successfully created.' };
    }
  }
};
