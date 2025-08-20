const mongoose = require('mongoose');

//Schema
const songSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      require: [true, 'Song title is required'],
      trim: true,
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Artist',
      require: [true, 'Artist is required'],
    },
    album: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Album',
    },
    duration: {
      type: Number,
      require: [true, 'Song duration is required'],
    },
    audioUrl: {
      type: String,
      require: [true, 'Audio URL is required'],
    },
    coverImage: {
      type: String,
      default: 'https://www.pexels.com/pt-br/foto/leve-luz-light-mesa-7260262/',
    },
    releaseDate: {
      type: Date,
      default: Date.now(),
    },
    genre: {
      type: String,
      trim: true,
    },
    plays: {
      type: Number,
      default: 0,
    },
    isExplicit: {
      type: Boolean,
      default: false,
    },
    likes: {
      type: Number,
      default: 0,
    },
    featuredArtists: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Artist',
      },
    ],
  },
  {
    timestamps: true,
  },
);

//Compile to for the model
const Song = mongoose.model('Song', songSchema);

module.exports = Song;
