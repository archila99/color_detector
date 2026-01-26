async function analyzeImage() {
  const fileInput = document.getElementById('image-upload');
  const analyzeButton = document.getElementById('analyze-button');
  const resultElement = document.getElementById('analysis-result');
  const rawDataElement = document.getElementById('raw-data');
  const loadingElement = document.getElementById('loading-message');

  const file = fileInput.files[0];

  if (!file) {
    resultElement.textContent = "Please select a file to analyze.";
    resultElement.style.color = "red";
    return;
  }

  const formData = new FormData();
  formData.append('photo', file); // must match backend Multer field

  try {
    loadingElement.classList.remove('hidden');
    resultElement.textContent = '';
    rawDataElement.textContent = '';
    analyzeButton.disabled = true;

    const response = await fetch('http://localhost:3000/analyze-photo-upload', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    loadingElement.classList.add('hidden');
    analyzeButton.disabled = false;

    if (response.ok) {
      resultElement.textContent = data.result;
      resultElement.style.color = data.isColorful ? 'green' : 'gray';
      rawDataElement.textContent = JSON.stringify(data, null, 2);
    } else {
      resultElement.textContent = `Error: ${data.error || 'Unknown error'}`;
      resultElement.style.color = 'red';
    }
  } catch (err) {
    loadingElement.classList.add('hidden');
    analyzeButton.disabled = false;
    resultElement.textContent = `Network error: ${err.message}`;
    resultElement.style.color = 'red';
  }
}

document.getElementById('analyze-button').addEventListener('click', analyzeImage);

// Folder processing function
async function processFolder() {
  const fileInput = document.getElementById('folder-upload');
  const processButton = document.getElementById('process-folder-button');
  const resultElement = document.getElementById('folder-result');
  const loadingElement = document.getElementById('folder-loading');
  const progressElement = document.getElementById('folder-progress');

  const files = fileInput.files;

  if (!files || files.length === 0) {
    resultElement.innerHTML = '<p style="color: red;">Please select a folder containing image files.</p>';
    return;
  }

  // Verify that files were selected from a folder (webkitRelativePath indicates folder selection)
  const firstFile = files[0];
  if (!firstFile.webkitRelativePath && !firstFile.path) {
    resultElement.innerHTML = '<p style="color: red;">Please select a folder, not individual files. Use the folder selection option in the file picker.</p>';
    return;
  }

  // Filter only image files (JPG, JPEG, PNG, etc.)
  const imageFiles = Array.from(files).filter(file => {
    const fileName = file.name.toLowerCase();
    return file.type.startsWith('image/') || 
           fileName.endsWith('.jpg') || 
           fileName.endsWith('.jpeg') || 
           fileName.endsWith('.png') || 
           fileName.endsWith('.gif') || 
           fileName.endsWith('.bmp');
  });

  if (imageFiles.length === 0) {
    resultElement.innerHTML = '<p style="color: red;">The selected folder does not contain any image files (JPG, PNG, etc.).</p>';
    return;
  }

  const formData = new FormData();
  imageFiles.forEach(file => {
    formData.append('photos', file);
  });

  try {
    loadingElement.classList.remove('hidden');
    progressElement.classList.remove('hidden');
    progressElement.innerHTML = `<p>Processing ${imageFiles.length} files...</p>`;
    resultElement.innerHTML = '';
    processButton.disabled = true;

    const response = await fetch('http://localhost:3000/process-folder', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    loadingElement.classList.add('hidden');
    processButton.disabled = false;

    if (response.ok) {
      const { results, downloadUrl, zipFileName } = data;
      
      let resultHTML = `
        <div style="background: #e8f5e9; padding: 1rem; border-radius: 4px; margin-top: 1rem;">
          <h3 style="margin-top: 0;">✅ Processing Complete!</h3>
          <p><strong>Total files:</strong> ${results.total}</p>
          <p><strong>Colorful:</strong> ${results.colorful}</p>
          <p><strong>Black & White:</strong> ${results.blackAndWhite}</p>
          ${results.errors > 0 ? `<p style="color: orange;"><strong>Errors:</strong> ${results.errors}</p>` : ''}
          <div style="margin-top: 1rem;">
            <a href="${downloadUrl}" download="${zipFileName}" 
               style="display: inline-block; padding: 12px 24px; background-color: #007bff; color: white; 
                      text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 10px;">
              📥 Download Sorted Folder (ZIP)
            </a>
          </div>
        </div>
      `;

      if (results.files.length > 0) {
        resultHTML += '<h4>File Details:</h4><ul style="max-height: 300px; overflow-y: auto;">';
        results.files.forEach(file => {
          const icon = file.category === 'colorful' ? '🎨' : file.category === 'b&w' ? '⚪' : '❌';
          const statusColor = file.status === 'success' ? 'green' : 'red';
          resultHTML += `<li style="color: ${statusColor};">${icon} ${file.name} → ${file.category || 'error'}</li>`;
        });
        resultHTML += '</ul>';
      }

      resultElement.innerHTML = resultHTML;
      progressElement.innerHTML = '';
    } else {
      resultElement.innerHTML = `<p style="color: red;">Error: ${data.error || 'Unknown error'}</p>`;
      progressElement.innerHTML = '';
    }
  } catch (err) {
    loadingElement.classList.add('hidden');
    processButton.disabled = false;
    resultElement.innerHTML = `<p style="color: red;">Network error: ${err.message}</p>`;
    progressElement.innerHTML = '';
  }
}

document.getElementById('process-folder-button').addEventListener('click', processFolder);
