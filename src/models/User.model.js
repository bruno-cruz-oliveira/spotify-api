const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

//Schema
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      require: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      require: [true, 'Email is required'],
      trim: true,
    },
    password: {
      type: String,
      require: [true, 'Password is required'],
      minLength: [6, 'Password must be at least 6 characters'],
    },
    profilePicture: {
      type: String,
      default:
        'https://www.pexels.com/pt-br/foto/fotografia-de-homem-em-camisa-branca-com-relogio-analogico-preto-redondo-697509/',
    },
    isAdmin: {
      type: Boolean,
      default: false,
    },
    likedSongs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        reg: 'Song',
      },
    ],
    likedAlbums: [
      {
        type: mongoose.Schema.Types.ObjectId,
        reg: 'Album',
      },
    ],
    followedArtists: [
      {
        type: mongoose.Schema.Types.ObjectId,
        reg: 'Artist',
      },
    ],
    followedPlaylists: [
      {
        type: mongoose.Schema.Types.ObjectId,
        reg: 'Playlist',
      },
    ],
  },
  {
    timestamps: true,
  },
);

//Method to compare password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

//Hash password before saving
userSchema.pre('save', async function (next) {
  //Only hash the password if it's modified
  if (!this.isModified('password')) {
    next();
  }

  //hash the password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

//Compile to for the model
const User = mongoose.model('User', userSchema);

module.exports = User;
