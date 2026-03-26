// Entry point for cPanel
// 1. Auto-sync database stacks (Self-Healing)
const syncDB = require('./sync-db-prod');
syncDB(); // Starts sync in background/parallel

// 2. Start the actual server
require('./src/server');
