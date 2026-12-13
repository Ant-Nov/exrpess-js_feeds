// Libs
import express from 'express';

// Controllers
import * as userController from '../controllers/user.js';

// Middleware
import { isAuth } from '../middleware/is-auth.js';

export const router = express.Router();

router.get('/:userId', isAuth, userController.getUserStatus);
router.put('/:userId', isAuth, userController.editUserStatus);
