const fs = require('node:fs');
const path = require('node:path');

function loadRuntime(root) {
  const file = path.join(root, '.claude', 'runtime.json');
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* setup has not run yet */ }
  const isLinux = process.platform === 'linux';
  return {
    browserExecutable: process.env.REMOTION_BROWSER_EXECUTABLE || saved.browserExecutable || undefined,
    chromeMode: process.env.REMOTION_CHROME_MODE || saved.chromeMode || (isLinux ? 'chrome-for-testing' : 'headless-shell'),
    gl: process.env.REMOTION_GL || saved.gl || (isLinux ? 'angle-egl' : 'angle'),
    concurrency: Number(process.env.REMOTION_CONCURRENCY || saved.concurrency || 1),
  };
}

module.exports = { loadRuntime };
