/**
 * Frontend Constants
 */
const API_CONFIG = {
  BASE_URL: 'http://localhost:3000',
  ENDPOINTS: {
    ANALYZE_PHOTO: '/analyze-photo-upload',
    PROCESS_FOLDER: '/process-folder',
    DOWNLOAD_ZIP: '/download-zip'
  }
};

const SUPPORTED_IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.gif', '.bmp'];

const MESSAGES = {
  NO_FILE_SELECTED: 'Please select a file to analyze.',
  NO_FOLDER_SELECTED: 'Please select a folder containing image files.',
  INVALID_FOLDER_SELECTION: 'Please select a folder, not individual files. Use the folder selection option in the file picker.',
  NO_IMAGES_IN_FOLDER: 'The selected folder does not contain any image files (JPG, PNG, etc.).',
  NETWORK_ERROR: 'Network error',
  UNKNOWN_ERROR: 'Unknown error'
};

const COLORS = {
  SUCCESS: 'green',
  ERROR: 'red',
  WARNING: 'orange',
  GRAY: 'gray',
  PRIMARY: '#007bff'
};

const ICONS = {
  COLORFUL: '🎨',
  BLACK_AND_WHITE: '⚪',
  ERROR: '❌',
  DOWNLOAD: '📥'
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { API_CONFIG, SUPPORTED_IMAGE_TYPES, MESSAGES, COLORS, ICONS };
}
