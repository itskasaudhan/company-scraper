const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, '..', 'scraper.log');

function log(level, message) {
  const line = `[${new Date().toISOString()}] ${level.toUpperCase()}: ${message}`;
  console.log(line);
  fs.appendFileSync(LOG_FILE, line + '\n');
}

module.exports = {
  info: (msg) => log('info', msg),
  warn: (msg) => log('warn', msg),
  error: (msg) => log('error', msg),
};