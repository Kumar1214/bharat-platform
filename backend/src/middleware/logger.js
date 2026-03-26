const morgan = require('morgan');
const logger = require('../utils/logger');

// Create a stream object with a 'write' function that will be used by morgan
const stream = {
    write: (message) => {
        // Use the info log level so the output will be picked up by both transports (file and console)
        logger.info(message.trim());
    },
};

// Build the morgan middleware
const requestLogger = morgan(
    ':method :url :status :res[content-length] - :response-time ms',
    { stream }
);

module.exports = requestLogger;
