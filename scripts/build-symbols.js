/* Copies the company list from ticker.js so the server functions track the same names. Runs on every deploy. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const list = fs.readFileSync(path.join(root, 'ticker.js'), 'utf8').match(/const STOCK_TICKERS = (\[[\s\S]*?\n\]);/)[1];
const symbols = Function('return ' + list)().map(t => t.sym);
if (symbols.length < 10 || new Set(symbols).size !== symbols.length) throw new Error('Ticker list is missing or has duplicates');
fs.writeFileSync(path.join(root, 'netlify/lib/symbols.json'), JSON.stringify(symbols) + '\n');
console.log(symbols.length + ' symbols');
