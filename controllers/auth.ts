// Libs
import * as argon2 from 'argon2';
import { validationResult } from 'express-validator';
import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';

// Shared
import { JWT_TOKEN_SECRET, JWT_EXPIRES_IN } from '../shared/env.ts';

// Models
import { User } from '../models/user.ts';

export const signupUser: RequestHandler = async (req, res, next) => {
  const result = validationResult(req);
  const validationErrors = result.array()?.map(obj => obj.msg);

  if (validationErrors?.length) {
    return res.status(400).json({
      message: validationErrors.join(', ') || 'Something went wrong'
    });
  }

  const name = req.body?.name;
  const email = req.body?.email;
  const password = req.body?.password;
  const passwordHash = await argon2.hash(password);
  const newUser = new User({ name, email, password: passwordHash, posts: [] });

  await newUser.save();

  res.status(200).json({ message: 'User has been successfully created.' });
}

export const loginUser: RequestHandler = async (req, res, next) => {
  const result = validationResult(req);
  const validationErrors = result.array()?.map(obj => obj.msg);

  if (validationErrors?.length) {
    return res.status(400).json({
      message: validationErrors.join(', ') || 'Something went wrong'
    });
  }

  const email = req.body?.email;
  const password = req.body?.password;
  const user = await User.findOne({ email });
  
  if (!user) {
    return res.status(401).json({
      message: 'User with this email doesn\'t exist.'
    });
  }

  const isTheSamePassword = await argon2.verify(user.password, password);

  if (!isTheSamePassword) {
    return res.status(401).json({
      message: 'Invalid password.'
    });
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

  res.status(200).json({ message: 'User has been successfully logged in.', userId: user._id, token });
}
