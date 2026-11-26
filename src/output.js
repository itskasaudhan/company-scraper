const fs = require('fs');
const path = require('path');

const COLUMNS = ['name', 'website', 'email', 'phone'];

function toCsv(rows) {
  const escape = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [COLUMNS.join(',')];
  for (const row of rows) {
    lines.push(COLUMNS.map((c) => escape(row[c])).join(','));
  }
  return lines.join('\n');
}

function saveResults(rows, format, outDir = 'output') {
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `companies.${format}`);
  const content = format === 'csv' ? toCsv(rows) : JSON.stringify(rows, null, 2);
  fs.writeFileSync(file, content);
  return file;
}

module.exports = { saveResults };