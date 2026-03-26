let GoogleGenerativeAI;
let genAI = null;

const NotificationService = require('../modules/notifications/NotificationService');
const logger = require('../utils/logger');

try {
    GoogleGenerativeAI = require('@google/generative-ai').GoogleGenerativeAI;
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';
    if (GEMINI_API_KEY) {
        genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    }
} catch (err) {
    logger.warn('[AIErrorAnalyzer] @google/generative-ai SDK not found in node_modules. AI analysis disabled.');
}

// Token conservation logic: Prevent crash loops from draining API quota
// Track last AI call timestamp per error context.
const analysisThrottle = new Map();
const THROTTLE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes per unique error

class AIErrorAnalyzer {
    /**
     * Analyzes an error stack and automatically alerts admins.
     * @param {Error} error The caught error object
     * @param {Object} context Context object containing req context (module, method, url)
     */
    async analyzeAndNotify(error, context) {
        if (!genAI) {
            logger.warn('[AIErrorAnalyzer] AI Engine unavailable (missing SDK/Key). Falling back to basic notification.');
            await this._sendBasicAlert(error, context);
            return;
        }

        // Token optimization: Throttle identical crashes
        const errorKey = `${context.module}:${context.url}:${error.message}`;
        const lastPolled = analysisThrottle.get(errorKey);
        const now = Date.now();

        if (lastPolled && (now - lastPolled < THROTTLE_WINDOW_MS)) {
            logger.info(`[AIErrorAnalyzer] Throttling AI request for ${errorKey} to conserve tokens.`);
            // Still send a basic alert so the admin knows it's happening again, but don't burn tokens
            await this._sendBasicAlert(error, context);
            return;
        }

        analysisThrottle.set(errorKey, now);

        try {
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

            // Clean the stack trace to avoid sending excessive tokens
            const shortStack = error.stack ? error.stack.split('\n').slice(0, 7).join('\n') : error.message;

            const prompt = `
You are an expert Node.js architect. An error has occurred in a production module of a massive app.
Module: ${context.module || 'Unknown'}
Endpoint: ${context.method} ${context.url}
Error Message: ${error.message}
Stack Trace:
${shortStack}

Analyze this error and provide a concise JSON diagnosis. 
Do not wrap it in markdown blockquotes like \`\`\`json. Return STRICTLY the JSON string.
Format:
{
  "rootCause": "Short explanation of why it crashed (max 2 sentences)",
  "resolutionCode": "A 1-sentence actionable fix a developer should apply",
  "affectedThreads": ["e.g. Identity Module", "Database Connection"]
}
`;

            const result = await model.generateContent(prompt);
            const text = result.response.text().trim();

            // Attempt to parse the AI output
            let analysisResult;
            try {
                // Strip out any potential markdown blocks if the AI hallucinates them
                const cleanJson = text.replace(/```json/g, '').replace(/```/g, '').trim();
                analysisResult = JSON.parse(cleanJson);
            } catch (parseError) {
                logger.error('[AIErrorAnalyzer] Failed to parse Gemini response as JSON:', text);
                analysisResult = {
                    rootCause: "AI failed to format response correctly. Suspected logic error.",
                    resolutionCode: "Check raw logs.",
                    affectedThreads: [context.module || 'Unknown']
                };
            }

            const alertTitle = `🚨 CRITICAL THREAD CRASH: ${context.module || 'Global'}`;
            const alertMessage = `
**Root Cause**: ${analysisResult.rootCause}
**Actionable Fix**: ${analysisResult.resolutionCode}
**Affected**: ${analysisResult.affectedThreads.join(', ')}
**Endpoint**: ${context.method} ${context.url}
**Raw Error**: ${error.message}
`;

            logger.info(`[AIErrorAnalyzer] Successfully diagnosed error for ${context.url}`);
            await NotificationService.notifyAdmins(alertTitle, alertMessage, 'error');

        } catch (aiError) {
            logger.error('[AIErrorAnalyzer] Gemini API failed to analyze the error:', aiError.message);
            await this._sendBasicAlert(error, context);
        }
    }

    /**
     * Fallback if AI gets rate limited or misconfigured
     */
    async _sendBasicAlert(error, context) {
        const alertTitle = `⚠️ Plugin Error: ${context.module || 'Unknown'}`;
        const alertMessage = `Endpoint ${context.method} ${context.url} crashed.\nMessage: ${error.message}`;
        await NotificationService.notifyAdmins(alertTitle, alertMessage, 'error');
    }
}

module.exports = new AIErrorAnalyzer();
