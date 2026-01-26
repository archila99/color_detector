/**
 * Application constants
 */
module.exports = {
  // Color analysis thresholds
  COLOR_THRESHOLD: 10, // Percentage threshold for colorful images
  COLOR_DIFFERENCE_THRESHOLD: 15, // RGB difference threshold

  // File upload limits
  MAX_FILES: 100,

  // Directory names
  FOLDERS: {
    BLACK_AND_WHITE: 'b&w',
    COLORFUL: 'colorful',
    TEMP_OUTPUT: 'temp-sorted-output',
    UPLOADS: 'uploads'
  },

  // Messages
  MESSAGES: {
    COLORFUL: '✅ Colorful photo',
    BLACK_AND_WHITE: '⚪ Black and white photo',
    PROCESSING_COMPLETE: (total, colorful, bAndW) => 
      `Processed ${total} files. ${colorful} colorful, ${bAndW} black & white.`
  }
};
