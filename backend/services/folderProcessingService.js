const path = require('path');
const imageAnalysisService = require('./imageAnalysisService');
const fileOperations = require('../utils/fileOperations');
const zipService = require('./zipService');
const { FOLDERS, MESSAGES } = require('../utils/constants');

/**
 * Folder Processing Service
 * Handles batch processing of images and folder organization
 */
class FolderProcessingService {
  /**
   * Processes multiple images and sorts them into folders
   * @param {Array} files - Array of uploaded files
   * @param {string} baseDir - Base directory for temporary storage
   * @returns {Promise<Object>} - Processing results
   */
  async processImages(files, baseDir) {
    const tempOutputDir = path.join(baseDir, FOLDERS.TEMP_OUTPUT);
    const bAndWDir = path.join(tempOutputDir, FOLDERS.BLACK_AND_WHITE);
    const colorfulDir = path.join(tempOutputDir, FOLDERS.COLORFUL);

    // Setup directories
    fileOperations.removeDirectory(tempOutputDir);
    fileOperations.ensureDirectoryExists(tempOutputDir);
    fileOperations.ensureDirectoryExists(bAndWDir);
    fileOperations.ensureDirectoryExists(colorfulDir);

    const results = {
      total: files.length,
      colorful: 0,
      blackAndWhite: 0,
      errors: 0,
      files: []
    };

    // Process each file
    for (const file of files) {
      await this._processSingleFile(file, bAndWDir, colorfulDir, results);
    }

    return {
      results,
      directories: {
        tempOutputDir,
        bAndWDir,
        colorfulDir
      }
    };
  }

  /**
   * Creates a zip file from processed images
   * @param {Object} directories - Directory paths
   * @param {string} uploadsDir - Uploads directory path
   * @returns {Promise<Object>} - Object with zipFileName and zipFilePath
   */
  async createZipFile(directories, uploadsDir) {
    const zipFileName = zipService.generateZipFileName();
    const zipFilePath = path.join(uploadsDir, zipFileName);

    await zipService.createZipFromDirectories(
      directories.tempOutputDir,
      zipFilePath,
      {
        directories: [
          { dirPath: directories.bAndWDir, zipPath: FOLDERS.BLACK_AND_WHITE },
          { dirPath: directories.colorfulDir, zipPath: FOLDERS.COLORFUL }
        ]
      }
    );

    return { zipFileName, zipFilePath };
  }

  /**
   * Cleans up temporary directories
   * @param {string} tempDir - Temporary directory path
   */
  cleanup(tempDir) {
    fileOperations.removeDirectory(tempDir);
  }

  /**
   * Processes a single image file
   * @param {Object} file - File object
   * @param {string} bAndWDir - Black & white directory
   * @param {string} colorfulDir - Colorful directory
   * @param {Object} results - Results object to update
   * @private
   */
  async _processSingleFile(file, bAndWDir, colorfulDir, results) {
    const originalName = file.originalname;
    const imagePath = file.path;

    try {
      const isColorful = await imageAnalysisService.analyzeImageColor(imagePath);

      if (isColorful === null) {
        results.errors++;
        results.files.push({ name: originalName, status: 'error', category: null });
        fileOperations.safeDeleteFile(imagePath);
        return;
      }

      // Determine destination folder
      const destDir = isColorful ? colorfulDir : bAndWDir;
      const destPath = path.join(destDir, originalName);

      // Copy file to appropriate folder
      fileOperations.copyFile(imagePath, destPath);
      fileOperations.safeDeleteFile(imagePath);

      // Update results
      if (isColorful) {
        results.colorful++;
      } else {
        results.blackAndWhite++;
      }

      results.files.push({
        name: originalName,
        status: 'success',
        category: isColorful ? 'colorful' : 'b&w'
      });
    } catch (err) {
      console.error(`Error processing ${originalName}:`, err.message);
      results.errors++;
      results.files.push({ name: originalName, status: 'error', category: null });
      fileOperations.safeDeleteFile(imagePath);
    }
  }
}

module.exports = new FolderProcessingService();
