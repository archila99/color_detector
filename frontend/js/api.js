/**
 * API Service
 * Handles all API communication
 */

/**
 * Analyzes a single image
 * @param {FormData} formData - Form data with image file
 * @returns {Promise<Object>} - Analysis result
 */
async function analyzeImageAPI(formData) {
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.ANALYZE_PHOTO}`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || MESSAGES.UNKNOWN_ERROR);
  }

  return data;
}

/**
 * Processes a folder of images
 * @param {FormData} formData - Form data with image files
 * @returns {Promise<Object>} - Processing result
 */
async function processFolderAPI(formData) {
  const response = await fetch(
    `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.PROCESS_FOLDER}`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.error || MESSAGES.UNKNOWN_ERROR);
  }

  return data;
}
