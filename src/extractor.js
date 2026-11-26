const cheerio = require('cheerio');

const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const JUNK_EMAIL = /\.(png|jpg|jpeg|gif|svg|webp)$|sentry|example\.com|wixpress/i;
const GENERIC_PREFIX = /^(info|contact|hello|support|sales|admin|office|help|team|press|careers|hr|enquiries|inquiries)@/i;

function extractName($, url) {
  const ogName = $('meta[property="og:site_name"]').attr('content');
  if (ogName && ogName.trim()) return ogName.trim();

  const title = $('title').first().text().trim();
  if (title) {
    // "Stripe | Financial Infrastructure" -> "Stripe"
    return title.split(/\s[|\-–—:]\s/)[0].trim();
  }

  // fallback: domain name
  return new URL(url).hostname.replace(/^www\./, '');
}

function extractEmail($) {
  // 1. mailto: links are the most reliable
  const mailto = $('a[href^="mailto:"]').first().attr('href');
  if (mailto) {
    const email = mailto.replace(/^mailto:/i, '').split('?')[0].trim();
    if (email) return email;
  }

  // 2. regex fallback, but only generic company addresses
  const matches = $('body').text().match(EMAIL_REGEX) || [];
  return matches.find((e) => !JUNK_EMAIL.test(e) && GENERIC_PREFIX.test(e)) || null;
}

function extractPhone($) {
  // only trust tel: links, a missing phone is better than a wrong one
  const tel = $('a[href^="tel:"]').first().attr('href');
  if (!tel) return null;
  return decodeURIComponent(tel.replace(/^tel:/i, '')).trim() || null;
}

function extractCompany(html, url) {
  const $ = cheerio.load(html);
  return {
    name: extractName($, url),
    website: new URL(url).origin,
    email: extractEmail($),
    phone: extractPhone($),
  };
}

module.exports = { extractCompany };