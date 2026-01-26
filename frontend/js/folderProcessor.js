/**
 * Folder Processor Module
 * Handles folder processing functionality
 */

/**
 * Processes a folder of images
 */
async function processFolder() {
  const elements = getFolderProcessorElements();
  const files = elements.fileInput.files;

  // Validate folder selection
  const validation = validateFolderSelection(files);
  if (!validation.valid) {
    showError(elements.resultElement, validation.message);
    return;
  }

  const { imageFiles } = validation;

  // Prepare form data
  const formData = new FormData();
  imageFiles.forEach(file => {
    formData.append('photos', file);
  });

  try {
    // Show loading state with wake-up message
    setLoadingState(elements, true, imageFiles.length);
    showWakeUpMessage(elements.loadingElement);

    // Ensure service is awake (for Render free tier)
    const isAwake = await ensureServiceAwake((progress) => {
      if (elements.progressElement) {
        elements.progressElement.innerHTML = `<p>${progress.message}</p>`;
      }
    });

    if (isAwake) {
      elements.progressElement.innerHTML = `<p>Processing ${imageFiles.length} files...</p>`;
    }

    // Call API
    const data = await processFolderAPI(formData);

    // Display results
    displayFolderProcessingResult(elements, data);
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
}

/**
 * Gets all DOM elements for folder processor
 * @returns {Object} - Object with all required elements
 */
function getFolderProcessorElements() {
  const fileInput = document.getElementById('folder-upload');
  const processButton = document.getElementById('process-folder-button');
  const resultElement = document.getElementById('folder-result');
  const loadingElement = document.getElementById('folder-loading');
  const progressElement = document.getElementById('folder-progress');
  
  // Validate critical elements exist
  if (!fileInput || !processButton || !resultElement || !loadingElement || !progressElement) {
    console.error('Folder processor: Required DOM elements not found');
  }
  
  return {
    fileInput,
    processButton,
    resultElement,
    loadingElement,
    progressElement
  };
}

/**
 * Sets loading state for folder processor
 * @param {Object} elements - DOM elements
 * @param {boolean} isLoading - Whether loading
 * @param {number} fileCount - Number of files being processed
 */
function setLoadingState(elements, isLoading, fileCount = 0) {
  if (!elements) {
    console.error('setLoadingState: elements object is null or undefined');
    return;
  }
  
  toggleVisibility(elements.loadingElement, isLoading);
  toggleVisibility(elements.progressElement, isLoading);
  setButtonState(elements.processButton, isLoading);
  
  if (isLoading && elements.progressElement) {
    elements.progressElement.innerHTML = `<p>Processing ${fileCount} files...</p>`;
    clearElement(elements.resultElement);
  } else if (elements.progressElement) {
    elements.progressElement.innerHTML = '';
  }
}

/**
 * Displays folder processing results
 * @param {Object} elements - DOM elements
 * @param {Object} data - Processing result data
 */
function displayFolderProcessingResult(elements, data) {
  const { results, downloadUrl, zipFileName } = data;
  
  let resultHTML = createResultSummaryHTML(results, downloadUrl, zipFileName);
  
  if (results.files && results.files.length > 0) {
    resultHTML += createFileDetailsHTML(results.files);
  }

  elements.resultElement.innerHTML = resultHTML;
  
  // Attach download button event listener
  attachDownloadButtonListener(downloadUrl, zipFileName);
}

/**
 * Attaches event listener to download button
 * @param {string} downloadUrl - Download URL
 * @param {string} zipFileName - Zip file name
 */
function attachDownloadButtonListener(downloadUrl, zipFileName) {
  const downloadButton = document.querySelector('.download-button[data-download-url]');
  if (downloadButton) {
    downloadButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      downloadZipFile(downloadUrl, zipFileName);
    });
  }
}

/**
 * Programmatically downloads the zip file
 * @param {string} downloadUrl - Download URL
 * @param {string} zipFileName - Zip file name
 */
function downloadZipFile(downloadUrl, zipFileName) {
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = zipFileName;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Creates HTML for result summary
 * @param {Object} results - Processing results
 * @param {string} downloadUrl - Download URL
 * @param {string} zipFileName - Zip file name
 * @returns {string} - HTML string
 */
function createResultSummaryHTML(results, downloadUrl, zipFileName) {
  return `
    <div class="result-summary">
      <h3>✅ Processing Complete!</h3>
      <p><strong>Total files:</strong> ${results.total}</p>
      <p><strong>Colorful:</strong> ${results.colorful}</p>
      <p><strong>Black & White:</strong> ${results.blackAndWhite}</p>
      ${results.errors > 0 ? `<p class="warning"><strong>Errors:</strong> ${results.errors}</p>` : ''}
      <div class="download-section">
        <button class="download-button" data-download-url="${downloadUrl}" data-filename="${zipFileName}">
          ${ICONS.DOWNLOAD} Download Sorted Folder (ZIP)
        </button>
      </div>
    </div>
  `;
}

/**
 * Creates HTML for file details list
 * @param {Array} files - Array of file results
 * @returns {string} - HTML string
 */
function createFileDetailsHTML(files) {
  let html = '<h4>File Details:</h4><ul class="file-list">';
  
  files.forEach(file => {
    const icon = getFileIcon(file.category);
    const statusColor = file.status === 'success' ? COLORS.SUCCESS : COLORS.ERROR;
    html += `<li style="color: ${statusColor};">${icon} ${file.name} → ${file.category || 'error'}</li>`;
  });
  
  html += '</ul>';
  return html;
}

/**
 * Gets icon for file category
 * @param {string} category - File category
 * @returns {string} - Icon emoji
 */
function getFileIcon(category) {
  switch (category) {
    case 'colorful':
      return ICONS.COLORFUL;
    case 'b&w':
      return ICONS.BLACK_AND_WHITE;
    default:
      return ICONS.ERROR;
  }
}

/**
 * Initializes folder processor event listeners
 */
function initFolderProcessor() {
  const processButton = document.getElementById('process-folder-button');
  if (processButton) {
    processButton.addEventListener('click', processFolder);
  }
}

// Initialize on DOM load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFolderProcessor);
} else {
  initFolderProcessor();
}
