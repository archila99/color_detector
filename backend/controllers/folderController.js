const path = require('path');
const folderProcessingService = require('../services/folderProcessingService');
const fileOperations = require('../utils/fileOperations');
const { MESSAGES } = require('../utils/constants');

/**
 * Folder Controller
 * Handles folder processing and zip download requests
 */
class FolderController {
  /**
   * Processes a folder of images and creates a zip file
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async processFolder(req, res) {
    const baseDir = __dirname;
    const uploadsDir = path.join(baseDir, 'uploads');

    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      // Ensure uploads directory exists
      fileOperations.ensureDirectoryExists(uploadsDir);

      // Process images
      const { results, directories } = await folderProcessingService.processImages(
        req.files,
        baseDir
      );

      // Create zip file
      const { zipFileName, zipFilePath } = await folderProcessingService.createZipFile(
        directories,
        uploadsDir
      );

      // Clean up temporary directories
      folderProcessingService.cleanup(directories.tempOutputDir);

      res.json({
        success: true,
        message: MESSAGES.PROCESSING_COMPLETE(
          results.total,
          results.colorful,
          results.blackAndWhite
        ),
        zipFileName,
        downloadUrl: `/download-zip/${zipFileName}`,
        results
      });
    } catch (err) {
      console.error('Error processing folder:', err.message);
      
      // Clean up on error
      const tempOutputDir = path.join(baseDir, 'temp-sorted-output');
      folderProcessingService.cleanup(tempOutputDir);

      res.status(500).json({ 
        error: 'Failed to process folder', 
        detail: err.message 
      });
    }
  }

  /**
   * Downloads a zip file
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  downloadZip(req, res) {
    const filename = req.params.filename;
    const uploadsDir = path.join(__dirname, 'uploads');
    const filePath = path.join(uploadsDir, filename);

    if (!fileOperations.fileExists(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Set headers for file download
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Stream the file and delete it after sending
    const fs = require('fs');
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);

    fileStream.on('end', () => {
      // Delete the zip file after download
      setTimeout(() => {
        fileOperations.safeDeleteFile(filePath);
      }, 1000);
    });

    fileStream.on('error', (err) => {
      console.error('Error streaming file:', err);
      res.status(500).json({ error: 'Error downloading file' });
    });
  }
}

module.exports = new FolderController();
