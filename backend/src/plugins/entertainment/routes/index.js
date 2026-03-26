const express = require('express');
const router = express.Router();

// Import existing entertainment module routes
// Import existing entertainment module routes
const musicRouter = require('../../../modules/entertainment/music.routes');
const podcastsRouter = require('../../../modules/entertainment/podcasts.routes');
const meditationRouter = require('../../../modules/entertainment/meditation.routes');

// Mount existing routes
router.use('/music', musicRouter);
router.use('/podcasts', podcastsRouter);
router.use('/meditation', meditationRouter);

module.exports = router;
