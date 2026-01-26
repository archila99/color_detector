/**
 * Image Analyzer Module
 * Handles single image analysis functionality
 */

/**
 * Analyzes a single uploaded image
 */
async function analyzeImage() {
  const elements = getImageAnalyzerElements();
  const file = elements.fileInput.files[0];

  // Validation
  if (!file) {
    showError(elements.resultElement, MESSAGES.NO_FILE_SELECTED);
    return;
  }

  // Prepare form data
  const formData = new FormData();
  formData.append('photo', file);

  try {
    // Show loading state with wake-up message
    setLoadingState(elements, true);
    showWakeUpMessage(elements.loadingElement);

    // Ensure service is awake (for Render free tier)
    const isAwake = await ensureServiceAwake((progress) => {
      if (elements.loadingElement) {
        elements.loadingElement.textContent = progress.message;
      }
    });

    if (!isAwake) {
      elements.loadingElement.textContent = 'Analyzing...';
    } else {
      elements.loadingElement.textContent = 'Analyzing...';
    }

    // Call API
    const data = await analyzeImageAPI(formData);

    // Display results
    displayImageAnalysisResult(elements, data);
  } catch (err) {
    showError(elements.resultElement, `${MESSAGES.NETWORK_ERROR}: ${err.message}`);
  } finally {
    setLoadingState(elements, false);
  }
}

/**
 * Shows wake-up message for free tier delay
 * @param {HTMLElement} element - Element to show message in
 */
function showWakeUpMessage(element) {
  if (!element) return;
  
  // Only show on production (not localhost)
  if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    if (element.tagName === 'DIV') {
      element.innerHTML = `
        <div class="wake-up-message">
          <p>⏳ Service is waking up (this may take up to 50 seconds on free tier)...</p>
          <p class="wake-up-note">Please wait while the server starts.</p>
        </div>
      `;
    } else {
      element.textContent = '⏳ Waking up service (may take up to 50 seconds)...';
    }
  }
}

/**
 * Gets all DOM elements for image analyzer
 * @returns {Object} - Object with all required elements
 */
function getImageAnalyzerElements() {
  const fileInput = document.getElementById('image-upload');
  const analyzeButton = document.getElementById('analyze-button');
  const resultElement = document.getElementById('analysis-result');
  const rawDataElement = document.getElementById('raw-data');
  const loadingElement = document.getElementById('loading-message');
  
  // Validate critical elements exist
  if (!fileInput || !analyzeButton || !resultElement || !loadingElement) {
    console.error('Image analyzer: Required DOM elements not found');
  }
  
  return {
    fileInput,
    analyzeButton,
    resultElement,
    rawDataElement,
    loadingElement
  };
}

/**
 * Sets loading state for image analyzer
 * @param {Object} elements - DOM elements
 * @param {boolean} isLoading - Whether loading
 */
function setLoadingState(elements, isLoading) {
  if (!elements) {
    console.error('setLoadingState: elements object is null or undefined');
    return;
  }
  
  toggleVisibility(elements.loadingElement, isLoading);
  setButtonState(elements.analyzeButton, isLoading);
  
  if (isLoading) {
    clearElement(elements.resultElement);
    if (elements.rawDataElement) {
      clearElement(elements.rawDataElement);
    }
  }
}

/**
 * Displays image analysis results
 * @param {Object} elements - DOM elements
 * @param {Object} data - Analysis data
 */
function displayImageAnalysisResult(elements, data) {
  if (!elements || !elements.resultElement) {
    console.error('displayImageAnalysisResult: elements or resultElement is null');
    return;
  }
  
  elements.resultElement.textContent = data.result;
  elements.resultElement.style.color = data.isColorful ? COLORS.SUCCESS : COLORS.GRAY;
  
  if (elements.rawDataElement) {
    elements.rawDataElement.textContent = JSON.stringify(data, null, 2);
  }
}

/**
 * Initializes image analyzer event listeners
 */
function initImageAnalyzer() {
  const analyzeButton = document.getElementById('analyze-button');
  if (analyzeButton) {
    analyzeButton.addEventListener('click', analyzeImage);
  }
}

// Initialize on DOM load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initImageAnalyzer);
} else {
  initImageAnalyzer();
}
