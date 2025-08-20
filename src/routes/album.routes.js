const express = require('express');
const {
  createAlbum,
  getAlbums,
  getAlbumById,
  updateAlbum,
  deleteAlbum,
  addSongsToAlbum,
  removeSongFromAlbum,
  getNewReleases,
} = require('../controllers/album.controller');
const { protect, isAdmin } = require('../middlewares/auth');
const upload = require('../middlewares/upload');

const albumRouter = express.Router();

//Public Routes
albumRouter.get('/', getAlbums);
albumRouter.get('/new-releases', getNewReleases);
albumRouter.get('/:id', getAlbumById);

//Admin
albumRouter.post(
  '/',
  protect,
  isAdmin,
  upload.single('coverImage'),
  createAlbum,
);
albumRouter.put(
  '/:id',
  protect,
  isAdmin,
  upload.single('coverImage'),
  updateAlbum,
);
albumRouter.delete('/:id', protect, isAdmin, deleteAlbum);

albumRouter.put('/:id/add-songs', protect, isAdmin, addSongsToAlbum);
albumRouter.put(
  '/:id/remove-song/:songId',
  protect,
  isAdmin,
  removeSongFromAlbum,
);

module.exports = albumRouter;
