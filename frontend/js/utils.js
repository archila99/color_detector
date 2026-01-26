/**
 * Utility Functions
 */

/**
 * Checks if a file is an image based on type or extension
 * @param {File} file - File object
 * @returns {boolean}
 */
function isImageFile(file) {
  const fileName = file.name.toLowerCase();
  return file.type.startsWith('image/') || 
         SUPPORTED_IMAGE_TYPES.some(ext => fileName.endsWith(ext));
}

/**
 * Filters files to only include images
 * @param {FileList} files - File list
 * @returns {Array<File>}
 */
function filterImageFiles(files) {
  return Array.from(files).filter(isImageFile);
}

/**
 * Validates folder selection
 * @param {FileList} files - File list
 * @returns {Object} - { valid: boolean, message?: string }
 */
function validateFolderSelection(files) {
  if (!files || files.length === 0) {
    return { valid: false, message: MESSAGES.NO_FOLDER_SELECTED };
  }

  const firstFile = files[0];
  if (!firstFile.webkitRelativePath && !firstFile.path) {
    return { valid: false, message: MESSAGES.INVALID_FOLDER_SELECTION };
  }

  const imageFiles = filterImageFiles(files);
  if (imageFiles.length === 0) {
    return { valid: false, message: MESSAGES.NO_IMAGES_IN_FOLDER };
  }

  return { valid: true, imageFiles };
}

/**
 * Shows or hides an element
 * @param {HTMLElement|null} element - DOM element
 * @param {boolean} show - Whether to show or hide
 */
function toggleVisibility(element, show) {
  if (!element) {
    console.warn('toggleVisibility: element is null or undefined');
    return;
  }
  
  if (show) {
    element.classList.remove('hidden');
  } else {
    element.classList.add('hidden');
  }
}

/**
 * Sets button disabled state
 * @param {HTMLElement|null} button - Button element
 * @param {boolean} disabled - Whether to disable
 */
function setButtonState(button, disabled) {
  if (!button) {
    console.warn('setButtonState: button is null or undefined');
    return;
  }
  button.disabled = disabled;
}

/**
 * Displays error message
 * @param {HTMLElement|null} element - Element to display error in
 * @param {string} message - Error message
 */
function showError(element, message) {
  if (!element) {
    console.error('showError: element is null or undefined', message);
    return;
  }
  
  if (element.tagName === 'P' || element.tagName === 'DIV') {
    element.textContent = message;
    element.style.color = COLORS.ERROR;
  } else {
    element.innerHTML = `<p style="color: ${COLORS.ERROR};">${message}</p>`;
  }
}

/**
 * Clears element content
 * @param {HTMLElement|null} element - Element to clear
 */
function clearElement(element) {
  if (!element) {
    return;
  }
  
  if (element.tagName === 'P') {
    element.textContent = '';
  } else {
    element.innerHTML = '';
  }
}
