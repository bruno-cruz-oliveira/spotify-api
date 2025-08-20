const express = require('express');
const {
  createPlaylist,
  getPlaylists,
  getUserPlaylists,
  updatePlaylist,
  deletePlaylist,
  addSongsToPlaylist,
  removeFromPlaylist,
  addCollaborator,
  removeCollaborator,
  getFeaturedPlaylists,
  getPlaylistById,
} = require('../controllers/playlist.controller');
const { protect } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const playlistRouter = express.Router();

//Public Routes
playlistRouter.get('/', getPlaylists);
playlistRouter.get('/featured', getFeaturedPlaylists);
playlistRouter.get('/:id', getPlaylistById);

//Admin
playlistRouter.post('/', protect, upload.single('coverImage'), createPlaylist);

playlistRouter.get('/user/me', protect, getUserPlaylists);
playlistRouter.put(
  '/:id',
  protect,
  upload.single('coverImage'),
  updatePlaylist,
);
playlistRouter.delete('/:id', protect, deletePlaylist);

playlistRouter.put('/:id/add-songs', protect, addSongsToPlaylist);
playlistRouter.put('/:id/add-collaborator', protect, addCollaborator);

playlistRouter.put('/:id/remove-song/:songId', protect, removeFromPlaylist);
playlistRouter.put('/:id/remove-collaborator', protect, removeCollaborator);

module.exports = playlistRouter;
