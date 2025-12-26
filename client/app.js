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
