import fs from 'node:fs';
import path from 'node:path';
import { Config } from '@remotion/cli/config';

const isLinux = process.platform === 'linux';
const runtimePath = path.join(process.cwd(), '.claude', 'runtime.json');
let runtime: Record<string, unknown> = {};
try { runtime = JSON.parse(fs.readFileSync(runtimePath, 'utf8')); } catch { /* use defaults before setup */ }
const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || runtime.browserExecutable;
const chromeMode = process.env.REMOTION_CHROME_MODE || runtime.chromeMode || (isLinux ? 'chrome-for-testing' : 'headless-shell');
const gl = process.env.REMOTION_GL || runtime.gl || (isLinux ? 'angle-egl' : 'angle');

if (typeof browserExecutable === 'string' && browserExecutable.length > 0) {
  Config.setBrowserExecutable(browserExecutable);
}
Config.setChromeMode(String(chromeMode) as "chrome-for-testing" | "headless-shell");
Config.setChromiumOpenGlRenderer(String(gl) as "angle-egl" | "angle" | "swangle" | "egl" | "swiftshader" | "vulkan");
Config.setVideoImageFormat('png');
Config.setPixelFormat('yuv420p');
Config.setCodec('h264');
Config.setCrf(14);
Config.setOverwriteOutput(true);
