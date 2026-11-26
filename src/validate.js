const axios = require('axios');

async function validateUrl(url) {
  // 1. Format check
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return { valid: false, reason: 'Invalid URL format' };
  }

  if (!['http:', 'https:'].includes(parsed.protocol)) {
    return { valid: false, reason: `Unsupported protocol: ${parsed.protocol}` };
  }

  // 2. Reachability check
  const config = {
    timeout: 5000,
    validateStatus: () => true, // don't throw on 4xx/5xx
    headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CompanyScraper/1.0)' },
  };

  try {
    let res = await axios.head(url, config);

    // Some servers reject HEAD, so retry with GET
    if (res.status === 405 || res.status === 501) {
      res = await axios.get(url, config);
    }

    if (res.status >= 400) {
      return { valid: false, reason: `Server responded with status ${res.status}` };
    }
    return { valid: true, reason: 'OK' };
  } catch (err) {
    const reasons = {
      ECONNABORTED: 'Request timed out',
      ENOTFOUND: 'Domain not found',
      ECONNREFUSED: 'Connection refused',
    };
    return { valid: false, reason: reasons[err.code] || `Unreachable (${err.code || err.message})` };
  }
}

module.exports = { validateUrl };