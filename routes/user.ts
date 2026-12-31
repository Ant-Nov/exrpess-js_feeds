// Libs
import express from 'express';

// Controllers
import * as userController from '../controllers/user.ts';

// Middleware
import { isAuth } from '../middleware/is-auth.ts';

export const router = express.Router();

router.get('/:userId', isAuth, userController.getUserStatus);
router.put('/:userId', isAuth, userController.editUserStatus);
