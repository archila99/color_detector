const fs = require('fs');
const path = require('path');

/**
 * File Operations Utility
 * Handles file system operations
 */
class FileOperations {
  /**
   * Ensures a directory exists, creates it if it doesn't
   * @param {string} dirPath - Directory path
   */
  ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }
  }

  /**
   * Removes a directory and all its contents
   * @param {string} dirPath - Directory path
   */
  removeDirectory(dirPath) {
    try {
      if (fs.existsSync(dirPath)) {
        fs.rmSync(dirPath, { recursive: true, force: true });
      }
    } catch (err) {
      console.error(`Error removing directory ${dirPath}:`, err.message);
    }
  }

  /**
   * Safely deletes a file
   * @param {string} filePath - File path
   */
  safeDeleteFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.error(`Error deleting file ${filePath}:`, err.message);
    }
  }

  /**
   * Copies a file from source to destination
   * @param {string} sourcePath - Source file path
   * @param {string} destPath - Destination file path
   */
  copyFile(sourcePath, destPath) {
    fs.copyFileSync(sourcePath, destPath);
  }

  /**
   * Checks if a file exists
   * @param {string} filePath - File path
   * @returns {boolean}
   */
  fileExists(filePath) {
    return fs.existsSync(filePath);
  }
}

module.exports = new FileOperations();
