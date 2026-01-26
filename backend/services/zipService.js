const archiver = require('archiver');
const fs = require('fs');
const path = require('path');
const fileOperations = require('../utils/fileOperations');

/**
 * Zip Service
 * Handles zip file creation and management
 */
class ZipService {
  /**
   * Creates a zip file from directories
   * @param {string} sourceDir - Source directory to zip
   * @param {string} outputPath - Output zip file path
   * @param {Object} options - Options for zip creation
   * @returns {Promise<void>}
   */
  async createZipFromDirectories(sourceDir, outputPath, options = {}) {
    return new Promise((resolve, reject) => {
      const { directories = [], compressionLevel = 9 } = options;
      
      // Ensure output directory exists
      const outputDir = path.dirname(outputPath);
      fileOperations.ensureDirectoryExists(outputDir);

      const output = fs.createWriteStream(outputPath);
      const archive = archiver('zip', { zlib: { level: compressionLevel } });

      output.on('close', () => {
        resolve();
      });

      archive.on('error', (err) => {
        console.error('Error creating zip:', err);
        reject(err);
      });

      archive.pipe(output);

      // Add directories to zip
      directories.forEach(({ dirPath, zipPath }) => {
        if (fileOperations.fileExists(dirPath)) {
          archive.directory(dirPath, zipPath);
        }
      });

      archive.finalize();
    });
  }

  /**
   * Generates a unique zip filename
   * @param {string} prefix - Filename prefix
   * @returns {string}
   */
  generateZipFileName(prefix = 'sorted-photos') {
    return `${prefix}-${Date.now()}.zip`;
  }
}

module.exports = new ZipService();
