const axios = require('axios');
const logger = require('./logger');

const RETRIES = 1;

async function fetchPage(url) {
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    try {
      const res = await axios.get(url, {
        timeout: 10000,
        maxRedirects: 5,
        responseType: 'text',
                headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; CompanyScraper/1.0)',
          Accept: 'text/html,application/xhtml+xml',
        },
        validateStatus: () => true,
      });

      if (res.status >= 500 && attempt < RETRIES) {
        logger.warn(`${url} returned ${res.status}, retrying...`);
        continue;
      }
      if (res.status >= 400) {
        logger.error(`${url} failed with status ${res.status}`);
        return { ok: false, html: null, error: `HTTP ${res.status}` };
      }

      const type = res.headers['content-type'] || '';
      if (!type.includes('text/html')) {
        logger.error(`${url} is not HTML (${type})`);
        return { ok: false, html: null, error: `Not HTML (${type})` };
      }

      logger.info(`Fetched ${url}`);
      return { ok: true, html: res.data, error: null };
    } catch (err) {
      if (attempt < RETRIES) {
        logger.warn(`${url} failed (${err.code || err.message}), retrying...`);
        continue;
      }
      logger.error(`${url} failed: ${err.code || err.message}`);
      return { ok: false, html: null, error: err.code || err.message };
    }
  }
}

module.exports = { fetchPage };