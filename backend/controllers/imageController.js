const imageAnalysisService = require('../services/imageAnalysisService');
const fileOperations = require('../utils/fileOperations');
const { MESSAGES } = require('../utils/constants');

/**
 * Image Controller
 * Handles single image analysis requests
 */
class ImageController {
  /**
   * Analyzes a single uploaded image
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async analyzeSingleImage(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const imagePath = req.file.path;
      const analysis = await imageAnalysisService.analyzeImageDetailed(imagePath);

      // Clean up uploaded file
      fileOperations.safeDeleteFile(imagePath);

      res.json({
        isColorful: analysis.isColorful,
        colorRatio: `${analysis.colorRatio}%`,
        result: analysis.isColorful ? MESSAGES.COLORFUL : MESSAGES.BLACK_AND_WHITE
      });
    } catch (err) {
      console.error('Error analyzing photo:', err.message);
      if (req.file) {
        fileOperations.safeDeleteFile(req.file.path);
      }
      res.status(500).json({ 
        error: 'Failed to analyze photo', 
        detail: err.message 
      });
    }
  }
}

module.exports = new ImageController();
