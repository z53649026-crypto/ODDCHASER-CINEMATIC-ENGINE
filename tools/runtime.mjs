import fs from 'node:fs';
import path from 'node:path';

function savedRuntime(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root, '.claude', 'runtime.json'), 'utf8'));
  } catch {
    return {};
  }
}

export function pythonExecutable(root) {
  if (process.env.PYTHON_EXECUTABLE) return process.env.PYTHON_EXECUTABLE;
  const saved = savedRuntime(root);
  if (saved.pythonExecutable) return saved.pythonExecutable;
  return path.join(root, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
}

export function renderConcurrency(root) {
  if (process.env.REMOTION_CONCURRENCY) return process.env.REMOTION_CONCURRENCY;
  const saved = savedRuntime(root);
  return String(saved.concurrency || 1);
}
