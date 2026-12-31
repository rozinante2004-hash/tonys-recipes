// node tools/lean-size.js <built index.html> … : how large a copy built without its comments is (tools/build.js test --out …), against the limit in
// self-tests.js (selftests_are_a_separate_download). Before a push: GitHub's run on the built copy stopped at it on 31 Dec 2026, and skipped the
// tests of the rules and of several phones, which come after it.
const fs = require('fs'), limit = +(/if\(kb > (\d+)\) throw/.exec(fs.readFileSync(__dirname + '/../self-tests.js', 'utf8')) || [])[1]; let bad = !limit;
for (const f of process.argv.slice(2)) { const kb = Math.round(fs.readFileSync(f, 'utf8').length / 1024); console.log(f + ': ' + kb + ' KB of ' + limit); if (!(kb <= limit)) bad = true; }
process.exit(bad ? 1 : 0);
