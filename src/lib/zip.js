'use strict';

const JSZip = require('jszip');

/**
 * Build an in-memory ZIP archive.
 * @param {Array<{name: string, data: Buffer|string}>} files
 * @returns {Promise<Buffer>}
 */
function createZip(files) {
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.name, file.data);
  }

  return zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
    platform: 'DOS' // keeps the archive friendly for Windows Explorer
  });
}

module.exports = { createZip };
