const AIErrorAnalyzer = require('../services/AIErrorAnalyzer');
const logger = require('../utils/logger');

// Store circuit breaker state
// Format: { [moduleName: string]: { failures: number, resetAt: number } }
const circuitStates = new Map();

// Configuration
const FAILURE_THRESHOLD = 5; // e.g. 5 failures
const RESET_TIMEOUT_MS = 60 * 1000; // 1 minute window to reset failures on success

/**
 * Middleware to check if a module's circuit breaker is tripped.
 * If tripped, returns 503. Otherwise, allows the request.
 */
const checkCircuitBreaker = (moduleName) => {
    return (req, res, next) => {
        let state = circuitStates.get(moduleName);
        if (!state) {
            state = { failures: 0, resetAt: Date.now() + RESET_TIMEOUT_MS };
            circuitStates.set(moduleName, state);
        }

        const now = Date.now();
        if (now > state.resetAt) {
            state.failures = 0;
            state.resetAt = now + RESET_TIMEOUT_MS;
        }

        if (state.failures >= FAILURE_THRESHOLD) {
            logger.warn(`[Sandbox] Circuit Breaker TRIPPED for module: ${moduleName}. Blocking request.`);
            return res.status(503).json({
                success: false,
                message: 'This module is temporarily paused for automated maintenance due to instability. Our engineers have been notified.'
            });
        }

        // Pass the module name down so the error handler knows which module crashed
        req.currentModuleName = moduleName;
        next();
    };
};

/**
 * Called by the global error handler when a route crashes.
 * Increments the failure count and triggers the AI analysis.
 */
const reportModuleCrash = (error, req) => {
    const moduleName = req.currentModuleName || 'Unknown';

    let state = circuitStates.get(moduleName);
    if (!state) {
        state = { failures: 0, resetAt: Date.now() + RESET_TIMEOUT_MS };
        circuitStates.set(moduleName, state);
    }

    state.failures++;
    logger.error(`[Sandbox] Crash in ${moduleName}. Failure ${state.failures}/${FAILURE_THRESHOLD}`);

    const context = {
        module: moduleName,
        method: req.method,
        url: req.originalUrl || req.url,
        body: req.body
    };

    // Fire and forget the AI analyzer
    AIErrorAnalyzer.analyzeAndNotify(error, context).catch(err => {
        logger.error(`[Sandbox] AIErrorAnalyzer failed: ${err.message}`);
    });
};

module.exports = {
    checkCircuitBreaker,
    reportModuleCrash
};
