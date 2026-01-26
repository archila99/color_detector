/**
 * Service Wake-Up Module
 * Handles waking up the Render service on free tier
 */

let serviceAwake = false;
let wakeUpInProgress = false;

/**
 * Checks if the service is awake by calling the health endpoint
 * @returns {Promise<boolean>} - True if service is awake
 */
async function checkServiceHealth() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout for health check
    
    const response = await fetch(
      `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.HEALTH}`,
      {
        method: 'GET',
        signal: controller.signal
      }
    );
    
    clearTimeout(timeoutId);
    
    if (response.ok) {
      serviceAwake = true;
      return true;
    }
    return false;
  } catch (err) {
    return false;
  }
}

/**
 * Wakes up the service with retries
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<boolean>} - True if service woke up successfully
 */
async function wakeUpService(onProgress) {
  if (serviceAwake) {
    return true;
  }

  if (wakeUpInProgress) {
    // Wait for existing wake-up to complete
    let attempts = 0;
    while (wakeUpInProgress && attempts < WAKE_UP_CONFIG.MAX_RETRIES) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      attempts++;
    }
    return serviceAwake;
  }

  wakeUpInProgress = true;
  const startTime = Date.now();

  try {
    for (let attempt = 1; attempt <= WAKE_UP_CONFIG.MAX_RETRIES; attempt++) {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      
      if (onProgress) {
        onProgress({
          attempt,
          elapsed,
          message: `Waking up service... (${elapsed}s)`
        });
      }

      const isAwake = await checkServiceHealth();
      
      if (isAwake) {
        serviceAwake = true;
        wakeUpInProgress = false;
        if (onProgress) {
          onProgress({
            success: true,
            message: 'Service is ready!'
          });
        }
        return true;
      }

      // Wait before next retry (except on last attempt)
      if (attempt < WAKE_UP_CONFIG.MAX_RETRIES) {
        await new Promise(resolve => setTimeout(resolve, WAKE_UP_CONFIG.RETRY_DELAY));
      }
    }

    wakeUpInProgress = false;
    return false;
  } catch (err) {
    wakeUpInProgress = false;
    return false;
  }
}

/**
 * Ensures service is awake before making API calls
 * @param {Function} onProgress - Callback for progress updates
 * @returns {Promise<boolean>} - True if service is ready
 */
async function ensureServiceAwake(onProgress) {
  if (serviceAwake) {
    return true;
  }
  return await wakeUpService(onProgress);
}
