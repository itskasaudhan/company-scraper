# Company Scraper

A command-line tool that takes company website URLs and extracts basic company info into JSON or CSV.

## Features implemented

**Minimal requirements (all done):**
- Input handling: accepts seed URLs, validates format (http/https only) and reachability (HEAD request, falls back to GET)
- Level 1 extraction: company name, website URL, email, phone
- Structured output: JSON or CSV
- Error handling: network errors, timeouts, non-HTML responses and missing data are logged and skipped without crashing

**Extras:**
- Retry once on network errors and 5xx responses
- Rate limiting via a configurable delay between requests
- File and console logging (`scraper.log`)

## Extraction level

Basic (Level 1) only.

## Setup

```bash
git clone <your-repo-url>
cd company-scraper
npm install
```

Requires Node.js 18+.

## Usage

```bash
node src/index.js --urls https://stripe.com https://vercel.com
node src/index.js --urls https://stripe.com --format csv
node src/index.js --urls https://stripe.com --delay 2000
```

Or with npm:

```bash
npm start -- --urls https://stripe.com https://vercel.com
```

| Option | Description | Default |
|---|---|---|
| `-u, --urls` | One or more seed URLs (required) | - |
| `-f, --format` | `json` or `csv` | `json` |
| `-d, --delay` | Delay between requests in ms | `1000` |

Output is written to `output/companies.json` or `output/companies.csv`. Sample outputs are included in the `output/` folder.

## Design decisions and assumptions

- **Seed URLs only.** Search-query input is not implemented, since search engines block scraping and need paid APIs.
- **Static HTML only.** Uses axios + cheerio, so JavaScript-rendered content is not captured.
- **Name:** taken from `og:site_name`, then the `<title>` (text before the first separator), then the domain.
- **Email:** `mailto:` links first, then a text search limited to generic addresses (info@, contact@, support@...) to avoid grabbing people's emails.
- **Phone:** only `tel:` links are trusted. A missing phone is better than a wrong one.
- **Missing data is `null`,** not a guess. Most homepages don't list contact details.
- **Only the given page is scraped.** Contact info often lives on `/contact`; crawling it is a possible future improvement.
- **Respect target sites:** a delay between requests and a clear User-Agent are used. Check a site's terms and robots.txt before scraping.

## Project structure

```
src/
  index.js      CLI entry point
  validate.js   URL format and reachability checks
  fetcher.js    HTTP fetching, retry, error handling
  extractor.js  HTML parsing with cheerio
  output.js     JSON/CSV writers
  logger.js     console + file logging
output/         sample output files
```
