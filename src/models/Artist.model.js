const mongoose = require('mongoose');

//Schema
const artistSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, 'Artist name is required'],
      trim: true,
    },
    bio: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
      default:
        'https://www.pexels.com/pt-br/foto/criativo-engenhoso-inventivo-mao-4471894/',
    },
    genres: [
      {
        type: String,
      },
    ],
    followers: {
      type: Number,
      default: 0,
    },
    albums: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Album',
      },
    ],
    songs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Song',
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

//Compile to for the model
const Artist = mongoose.model('Artist', artistSchema);

module.exports = Artist;
