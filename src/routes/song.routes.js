const express = require('express');
const {
  createSong,
  getSongs,
  getSongById,
  updateSong,
  deleteSong,
  getTopSongs,
  getNewReleases,
} = require('../controllers/song.controller');
const { protect, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const songRouter = express.Router();

//Configure multer to handle multiple file types
const songUpdate = upload.fields([
  { name: 'audio', maxCount: 1 },
  { name: 'cover', maxCount: 1 },
]);

//Public Routes
songRouter.get('/', getSongs);
songRouter.get('/top', getTopSongs);
songRouter.get('/new-releases', getNewReleases);
songRouter.get('/:id', getSongById);

//Admin
songRouter.post('/', protect, isAdmin, songUpdate, createSong);
songRouter.put('/:id', protect, isAdmin, songUpdate, updateSong);
songRouter.delete('/:id', protect, isAdmin, deleteSong);

module.exports = songRouter;
