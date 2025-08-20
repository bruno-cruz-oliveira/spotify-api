const express = require('express');
const mongoose = require('mongoose');
const { StatusCodes } = require('http-status-codes');
const dotenv = require('dotenv');
const userRouter = require('./routes/user.routes');
const artistRouter = require('./routes/artist.routes');
const albumRouter = require('./routes/album.routes');
const songRouter = require('./routes/song.routes');
const playlistRouter = require('./routes/playlist.routes');

//Load environment variables
dotenv.config();

//Initialize app
const app = express();
const PORT = process.env.PORT ?? 5000;

//Connect to database
mongoose
  .connect(process.env.MONGO_URL)
  .then(() => {
    console.log('[DB] Database connected...');
  })
  .catch(error => {
    console.log('[DB] Error connecting to database', error.message);
  });

//Pass incoming data
app.use(express.json());

//Routes
app.use('/api/users', userRouter);
app.use('/api/artists', artistRouter);
app.use('/api/albums', albumRouter);
app.use('/api/songs', songRouter);
app.use('/api/playlists', playlistRouter);

//!Error Handling middleware
//404
app.use((req, res, next) => {
  const error = new Error('Not Found');
  error.status = StatusCodes.NOT_FOUND;

  next(error);
});

//Global error handler
app.use((err, req, res) => {
  res.status(err.status || StatusCodes.INTERNAL_SERVER_ERROR).json({
    message: err.message || 'Internal server Error',
    status: 'error',
  });
});

//Start the server
app.listen(PORT, () => {
  console.log(`[server] server is running on port ${PORT}`);
});
