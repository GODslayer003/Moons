import express from 'express';
import {
  addUserActivity,
  changeUserPassword,
  deleteUserAccount,
  downloadImage,
  getUserProfile,
  login,
  signup,
  updateUserProfile,
} from '../controllers/UserController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/profile', authMiddleware, getUserProfile);
router.patch('/profile', authMiddleware, updateUserProfile);
router.patch('/profile/password', authMiddleware, changeUserPassword);
router.post('/profile/activity', authMiddleware, addUserActivity);
router.delete('/profile', authMiddleware, deleteUserAccount);
router.get('/download-image', downloadImage);

export default router;
