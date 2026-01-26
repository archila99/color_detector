const { Jimp } = require('jimp');
const { COLOR_THRESHOLD, COLOR_DIFFERENCE_THRESHOLD } = require('../utils/constants');

/**
 * Image Analysis Service
 * Handles all image color analysis logic
 */
class ImageAnalysisService {
  /**
   * Analyzes an image to determine if it's colorful or black & white
   * @param {string} imagePath - Path to the image file
   * @returns {Promise<boolean|null>} - true if colorful, false if b&w, null if error
   */
  async analyzeImageColor(imagePath) {
    try {
      const image = await Jimp.read(imagePath);
      const { totalPixels, colorPixels } = this._scanImagePixels(image);
      const colorRatio = (colorPixels / totalPixels) * 100;
      
      return colorRatio > COLOR_THRESHOLD;
    } catch (err) {
      console.error(`Error analyzing ${imagePath}:`, err.message);
      return null;
    }
  }

  /**
   * Analyzes a single image and returns detailed results
   * @param {string} imagePath - Path to the image file
   * @returns {Promise<Object>} - Analysis results with isColorful and colorRatio
   */
  async analyzeImageDetailed(imagePath) {
    try {
      const image = await Jimp.read(imagePath);
      const { totalPixels, colorPixels } = this._scanImagePixels(image);
      const colorRatio = (colorPixels / totalPixels) * 100;
      const isColorful = colorRatio > COLOR_THRESHOLD;

      return {
        isColorful,
        colorRatio: parseFloat(colorRatio.toFixed(2))
      };
    } catch (err) {
      console.error(`Error analyzing ${imagePath}:`, err.message);
      throw err;
    }
  }

  /**
   * Scans image pixels to count colorful pixels
   * @param {Object} image - Jimp image object
   * @returns {Object} - Object with totalPixels and colorPixels counts
   * @private
   */
  _scanImagePixels(image) {
    let totalPixels = 0;
    let colorPixels = 0;

    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];

      totalPixels++;
      
      // Check if pixel has significant color variation
      if (
        Math.abs(r - g) > COLOR_DIFFERENCE_THRESHOLD ||
        Math.abs(r - b) > COLOR_DIFFERENCE_THRESHOLD ||
        Math.abs(g - b) > COLOR_DIFFERENCE_THRESHOLD
      ) {
        colorPixels++;
      }
    });

    return { totalPixels, colorPixels };
  }
}

module.exports = new ImageAnalysisService();
