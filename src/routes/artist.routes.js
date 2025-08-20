const express = require('express');
const {
  createArtist,
  getArtists,
  getArtistsById,
  updateArtist,
  deleteArtist,
  getTopArtist,
  getArtistTopSongs,
} = require('../controllers/artist.controller');
const { protect, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const artistRouter = express.Router();

//Public Routes
artistRouter.get('/', getArtists);
artistRouter.get('/top', getTopArtist);
artistRouter.get('/:id/top-songs', getArtistTopSongs);
artistRouter.get('/:id', getArtistsById);

//Admin
artistRouter.post('/', protect, isAdmin, upload.single('image'), createArtist);
artistRouter.put(
  '/:id',
  protect,
  isAdmin,
  upload.single('image'),
  updateArtist,
);
artistRouter.delete('/:id', protect, isAdmin, deleteArtist);

module.exports = artistRouter;
