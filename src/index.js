const { Command } = require('commander');
const { validateUrl } = require('./validate');
const { fetchPage } = require('./fetcher');
const { extractCompany } = require('./extractor');
const { saveResults } = require('./output');
const logger = require('./logger');

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const program = new Command();
program
  .name('company-scraper')
  .description('Extract basic company info from a list of website URLs')
  .requiredOption('-u, --urls <urls...>', 'one or more seed URLs')
  .option('-f, --format <format>', 'output format: json or csv', 'json')
  .option('-d, --delay <ms>', 'delay between requests in ms', '1000')
  .parse();

const opts = program.opts();

async function main() {
  if (!['json', 'csv'].includes(opts.format)) {
    logger.error(`Unsupported format "${opts.format}", use json or csv`);
    process.exit(1);
  }

  const results = [];
  let failed = 0;

  for (const url of opts.urls) {
    const check = await validateUrl(url);
    if (!check.valid) {
      logger.error(`Skipping ${url}: ${check.reason}`);
      failed++;
      continue;
    }

    const page = await fetchPage(url);
    if (!page.ok) {
      failed++;
      continue;
    }

    try {
      results.push(extractCompany(page.html, url));
    } catch (err) {
      logger.error(`Extraction failed for ${url}: ${err.message}`);
      failed++;
    }

    await sleep(Number(opts.delay)); // simple rate limiting
  }

  if (results.length === 0) {
    logger.error('No companies extracted.');
    process.exit(1);
  }

  const file = saveResults(results, opts.format);
  logger.info(`Done. ${results.length} succeeded, ${failed} failed. Saved to ${file}`);
}

main();