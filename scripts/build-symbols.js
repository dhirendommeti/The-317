/* Copies the company list from ticker.js so the server functions track the same names. Runs on every deploy. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const list = fs.readFileSync(path.join(root, 'ticker.js'), 'utf8').match(/const STOCK_TICKERS = (\[[\s\S]*?\n\]);/)[1];
const companies = Function('return ' + list)().map(({ sym, name, sector, state }) => ({ sym, name, sector, state }));
const symbols = companies.map(c => c.sym);
if (symbols.length < 10 || new Set(symbols).size !== symbols.length) throw new Error('Ticker list is missing or has duplicates');
fs.writeFileSync(path.join(root, 'netlify/lib/symbols.json'), JSON.stringify(symbols) + '\n');
fs.writeFileSync(path.join(root, 'netlify/lib/companies.json'), JSON.stringify(companies) + '\n');
console.log(symbols.length + ' symbols');
