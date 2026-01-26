/**
 * Frontend Constants
 */
// Detect API base URL - use current origin in production, localhost in development
const getApiBaseUrl = () => {
  // If we're on localhost, use localhost:3000 for development
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:3000';
  }
  // Otherwise, use the current origin (works for Render and other deployments)
  return window.location.origin;
};

const API_CONFIG = {
  BASE_URL: getApiBaseUrl(),
  ENDPOINTS: {
    ANALYZE_PHOTO: '/analyze-photo-upload',
    PROCESS_FOLDER: '/process-folder',
    DOWNLOAD_ZIP: '/download-zip',
    HEALTH: '/health'
  }
};

// Service wake-up configuration
const WAKE_UP_CONFIG = {
  TIMEOUT: 60000, // 60 seconds timeout for wake-up
  RETRY_DELAY: 2000, // 2 seconds between retries
  MAX_RETRIES: 30 // Maximum retry attempts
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
