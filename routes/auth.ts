// Libs
import express from 'express';
import { body } from 'express-validator';

// Controllers
import * as authController from '../controllers/auth.ts';

// Models
import { User } from '../models/user.ts';


export const router = express.Router();

router.post(
  '/signup',
  body('email')
    .isEmail().withMessage('Invalid email')
    .custom(async value => {
      const user = await User.findOne({ email: value });

      if (user) {
        throw new Error('An account with this email already exists.');
      }

      return true;
    })
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password should contain at least 8 characters')
    .isAlphanumeric().withMessage('Only alphanumeric characters are allowed in a password')
    .trim(),
  body('name')
    .isLength({ min: 2 }).withMessage('Name should contain at least 2 characters'),
  authController.signupUser
);

router.post(
  '/login',
  body('email')
    .isEmail().withMessage('Invalid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('Password should contain at least 8 characters')
    .trim(),
  authController.loginUser
);
