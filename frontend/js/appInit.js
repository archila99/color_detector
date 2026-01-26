/**
 * Application Initialization
 * Handles initial setup and free tier detection
 */

/**
 * Initializes the application
 */
function initApp() {
  // Show free tier notice if not on localhost
  showFreeTierNotice();
  
  // Pre-wake service on page load (optional, can be removed if you want lazy wake-up)
  // preWakeService();
}

/**
 * Shows free tier notice for production deployments
 */
function showFreeTierNotice() {
  const notice = document.getElementById('free-tier-notice');
  if (!notice) return;
  
  // Only show on production (not localhost)
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    toggleVisibility(notice, true);
  }
}

/**
 * Pre-wakes the service on page load (optional)
 * Uncomment if you want to wake up the service immediately when page loads
 */
async function preWakeService() {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return; // Skip on localhost
  }
  
  // Silently wake up the service in the background
  ensureServiceAwake().catch(() => {
    // Ignore errors for pre-wake
  });
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
