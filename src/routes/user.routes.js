const express = require('express');
const {
  registerUser,
  loginUser,
  getUserProfile,
  getUsers,
  updateUserProfile,
  toggleLikeSong,
  toggleFollowArtist,
  toggleFollowPlaylist,
} = require('../controllers/user.controller');
const { protect, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const userRouter = express.Router();

//Public Routes
userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);

//Private Routes
userRouter.get('/profile', protect, getUserProfile);
userRouter.get('/', protect, isAdmin, getUsers);
userRouter.put(
  '/profile',
  protect,
  upload.single('profilePicture'),
  updateUserProfile,
);

userRouter.put('/like-song/:id', protect, toggleLikeSong);
userRouter.put('/follow-artist/:id', protect, toggleFollowArtist);
userRouter.put('/follow-playlist/:id', protect, toggleFollowPlaylist);
module.exports = userRouter;
