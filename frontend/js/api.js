/**
 * API Service
 * Handles all API communication
 */

/**
 * Creates an abort controller with timeout
 * @param {number} timeoutMs - Timeout in milliseconds
 * @returns {Object} - { controller, timeoutId }
 */
function createTimeoutController(timeoutMs) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  return { controller, timeoutId };
}

/**
 * Makes an API request with retry logic for service wake-up
 * @param {string} url - API endpoint URL
 * @param {Object} options - Fetch options
 * @param {number} retries - Number of retries remaining
 * @returns {Promise<Response>} - Fetch response
 */
async function apiRequestWithRetry(url, options = {}, retries = 2) {
  try {
    const { controller, timeoutId } = createTimeoutController(120000); // 2 minute timeout
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response;
  } catch (err) {
    // If it's an abort (timeout) or network error and we have retries left, retry
    if (retries > 0 && (err.name === 'AbortError' || err.name === 'TypeError')) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      return apiRequestWithRetry(url, options, retries - 1);
    }
    throw err;
  }
}

/**
 * Analyzes a single image
 * @param {FormData} formData - Form data with image file
 * @returns {Promise<Object>} - Analysis result
 */
async function analyzeImageAPI(formData) {
  const response = await apiRequestWithRetry(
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
  const response = await apiRequestWithRetry(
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
