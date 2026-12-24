'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const RAR_CANDIDATES = [
  process.env.RAR_BIN,
  'C:\\Program Files\\WinRAR\\Rar.exe',
  'C:\\Program Files (x86)\\WinRAR\\Rar.exe',
  'rar'
].filter(Boolean);

function findRarBinary() {
  for (const candidate of RAR_CANDIDATES) {
    if (candidate === 'rar') return candidate;
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

/**
 * Build a RAR archive from in-memory files.
 * @param {Array<{name: string, data: Buffer|string}>} files
 * @returns {Promise<Buffer>}
 */
async function createRar(files) {
  const rarBin = findRarBinary();
  if (!rarBin) {
    throw new Error('RAR tool is not available');
  }

  const workDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'holiday-rar-'));
  const archivePath = path.join(workDir, 'archive.rar');

  try {
    const inputNames = [];
    for (const file of files) {
      const filePath = path.join(workDir, file.name);
      await fs.promises.writeFile(filePath, file.data);
      inputNames.push(file.name);
    }

    const result = spawnSync(
      rarBin,
      ['a', '-ep', '-m3', '-y', '-idq', archivePath, ...inputNames],
      { cwd: workDir, windowsHide: true }
    );

    if (result.status !== 0 || !fs.existsSync(archivePath)) {
      const detail = String(result.stderr || result.stdout || result.error || 'RAR build failed');
      throw new Error(detail.trim() || 'RAR build failed');
    }

    return fs.promises.readFile(archivePath);
  } finally {
    await fs.promises.rm(workDir, { recursive: true, force: true });
  }
}

module.exports = { createRar };
