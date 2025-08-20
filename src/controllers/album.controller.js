const asyncHandler = require('express-async-handler');
const { StatusCodes } = require('http-status-codes');
const Artist = require('../models/Artist.model');
const Album = require('../models/Album.model');
const Song = require('../models/Song.model');
const { uploadToCloudinary } = require('../utils/cloudinaryUpload');

//@Dest - Create a new Album
//@Route - POST /api/albums
//@Access - Private/admin

const createAlbum = asyncHandler(async (req, res) => {
  //Check if request body is defined
  if (!req.body) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error('Request body is required');
  }

  const { title, artistId, releaseDate, genre, description, isExplicit } =
    req.body;

  //Validation
  if (!title || !artistId || !releaseDate || !genre || !description) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error(
      'Title, artistId, releaseDate, genre and description are required',
    );
  }

  if (title.length < 3 || title.length > 100) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error('Title must be between 3 and 100 characters');
  }

  if (description.length < 3 || description.length > 100) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error('Description must be between 10 and 200 characters');
  }

  //Check if album already exists
  const albumExists = await Album.findOne({ title });
  if (albumExists) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Album already exists');
  }

  //Check if artist already exists
  const artist = await Artist.findById(artistId);
  if (!artist) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Artist Not Found');
  }

  //Upload cover image if provided
  let coverImageUrl = '';
  if (req.file) {
    const result = await uploadToCloudinary(req.file.path, 'spotify/albums');
    coverImageUrl = result.secure_url;
  }

  //Create album
  const album = await Album.create({
    title,
    artist: artistId,
    releasedDate: releaseDate ? new Date(releaseDate) : Date.now(),
    coverImage: coverImageUrl || undefined,
    genre,
    description,
    isExplicit: isExplicit == 'true',
  });

  //Add album to artist's albums
  artist.albums.push(album._id);
  await artist.save();
  res.status(StatusCodes.CREATED).json(album);
});

//@Dest - Get all Albums with filtering and pagination
//@Route - GET /api/albums
//@Access - Public

const getAlbums = asyncHandler(async (req, res) => {
  const { genre, artist, search, page = 1, limit = 10 } = req.query;

  //Build filter object
  const filter = {};

  if (genre) filter.genre = genre;

  if (artist) filter.artist = artist;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { genre: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }

  //Count total albums with filter
  const count = await Album.countDocuments(filter);

  //Pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);

  //Get albums
  const albums = await Album.find(filter)
    .sort({ releaseDate: -1 })
    .limit(parseInt(limit))
    .skip(skip)
    .populate('artist', 'name image');

  res.status(StatusCodes.OK).json({
    albums,
    page: parseInt(page),
    pages: Math.ceil(count / parseInt(limit)),
    totalAlbums: count,
  });
});

//@Dest - Get Album by ID
//@Route - GET /api/albums/:id
//@Access - Public

const getAlbumById = asyncHandler(async (req, res) => {
  const album = await Album.findById(req.params.id).populate(
    'artist',
    'name image bio',
  );

  if (album) {
    res.status(StatusCodes.OK).json(album);
  } else {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Album not found');
  }
});

//@Dest - Update Album details
//@Route - PUT /api/albums/:id
//@Access - Private/Admin

const updateAlbum = asyncHandler(async (req, res) => {
  const { title, releasedDate, genre, description, isExplicit } = req.body;

  const album = await Album.findById(req.params.id);
  if (!album) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Album not found');
  }

  //Update album details
  album.title = title || album.title;
  album.releasedDate = releasedDate || album.releasedDate;
  album.genre = genre || album.genre;
  album.description = description || album.description;
  album.isExplicit =
    isExplicit !== undefined ? isExplicit === 'true' : album.isExplicit;

  //Update image if provided
  if (req.file) {
    const result = await uploadToCloudinary(req.file.path, 'spotify/albums');
    album.coverImage = result.secure_url;
  }

  //reSave
  const updatedAlbum = await album.save();
  res.status(StatusCodes.OK).json(updatedAlbum);
});

//! @Dest - Delete Album
//@Route - DELETE /api/albums/:id
//@Access - Private/Admin

const deleteAlbum = asyncHandler(async (req, res) => {
  const album = await Album.findById(req.params.id);
  if (!album) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Album not found');
  }

  // Remove album from artist's albums
  await Artist.updateOne(
    { _id: album.artist },
    { $pull: { albums: album._id } },
  );

  // Update songs to remove album reference
  await Song.updateMany({ album: album._id }, { $unset: { album: 1 } });
  await album.deleteOne();
  res.status(StatusCodes.OK).json({
    message: 'Album removed',
  });
});

//@Dest - Add Songs to Album
//@Route - PUT /api/albums/:id/add-songs
//@Access - Private/Admin

const addSongsToAlbum = asyncHandler(async (req, res) => {
  const { songIds } = req.body;

  if (!songIds || !Array.isArray(songIds)) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error('Song IDs are required');
  }

  //find the album
  const album = await Album.findById(req.params.id);
  if (!album) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('Album Not Found');
  }

  //Check if current user is creator or collaborator
  if (
    !album.creator.equals(req.user._id) &&
    !album.collaborators.some(collab => collab.equals(req.user._ids))
  ) {
    res.status(StatusCodes.FORBIDDEN);
    throw new Error('Not authorized to modify this album');
  }

  //Add songs to album
  for (const songId of songIds) {
    //check if song exist
    const song = await Song.findById(songId);

    if (!song) {
      continue; //Skip if song doesn't exists
    }

    //Check if song already in a album
    if (album.songs.includes(songId)) {
      continue; //Skip if song is already in the album
    }
    //Add song to album
    album.songs.push(songId);
    console.log(album);
  }
  await album.save();

  res.status(StatusCodes.OK).json(album);
});

// !@Dest - Remove Song from Album
//@Route - PUT /api/albums/:id/remove-song/:songId
//@Access - Private/Admin

const removeSongFromAlbum = asyncHandler(async (req, res) => {
  //find the album
  const album = await Album.findById(req.params.id);
  if (!album) {
    res.status(StatusCodes.NOT_FOUND);
    throw new Error('album not found');
  }

  // Check if current user is creator or collaborator
  if (
    !album.creator.equals(req.user._id) &&
    !album.collaborators.some(collab => collab.equals(req.user._id))
  ) {
    res.status(StatusCodes.FORBIDDEN);
    throw new Error('Not authorized to modify this album');
  }

  const songId = req.params.songId;
  //Check if song is in the album
  if (!album.songs.includes(songId)) {
    res.status(StatusCodes.BAD_REQUEST);
    throw new Error('Song is not in the album');
  }

  //Remove song from album
  album.songs = album.songs.filter(id => id.toString() !== songId);
  await album.save();
  res.status(StatusCodes.OK).json({ message: 'Song removed from album' });
});

//@Dest - Get new releases (Recently added albums)
//@Route - GET /api/albums/new-releases?limit=10
//@Access - Public

const getNewReleases = asyncHandler(async (req, res) => {
  const { limit = 10 } = req.query;

  const albums = await Album.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('artist', 'name image')
    .populate('songs', 'title, coverImage');

  res.status(StatusCodes.OK).json(albums);
});

module.exports = {
  createAlbum,
  getAlbums,
  getAlbumById,
  updateAlbum,
  deleteAlbum,
  addSongsToAlbum,
  removeSongFromAlbum,
  getNewReleases,
};
