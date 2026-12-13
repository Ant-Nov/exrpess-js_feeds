// Libs
import express from 'express';
import { body } from 'express-validator';

// Controllers
import * as feedsController from '../controllers/feeds.js';

// Middleware
import { isAuth } from '../middleware/is-auth.js';

export const router = express.Router();

router.get('/posts', isAuth, feedsController.getPosts);
router.get('/posts/:id', isAuth, feedsController.getPost);

router.post(
  '/posts',
  isAuth,
  body('title')
    .trim()
    .isLength({ min: 5 })
    .withMessage('Title should contain at least 5 characters.'),
  body('content')
    .trim()
    .isLength({ min: 5 })
    .withMessage('Content should contain at least 5 characters.'),
  feedsController.createPost
);

router.put('/posts/:id', isAuth, feedsController.editPost);
router.delete('/posts/:id', isAuth, feedsController.deletePost);