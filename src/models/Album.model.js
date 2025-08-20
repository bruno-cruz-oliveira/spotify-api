const mongoose = require('mongoose');

//Schema
const albumSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      require: [true, 'Album title is required'],
      trim: true,
    },
    artist: {
      type: mongoose.Schema.Types.ObjectId,
      require: [true, 'Artist is required'],
      ref: 'Artist',
    },
    releasedDate: {
      type: Date,
      default: Date.now(),
    },
    coverImage: {
      type: String,
      default:
        'https://www.pexels.com/pt-br/foto/disco-de-vinil-preto-tocando-no-toca-discos-1389429/ ',
    },
    songs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        reg: 'Song',
      },
    ],
    genre: {
      type: String,
      trim: true,
    },
    likes: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      trim: true,
    },
    isExplicit: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

//Compile to for the model
const Album = mongoose.model('Album', albumSchema);

module.exports = Album;
