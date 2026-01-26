const express = require('express');
const multer = require('multer');
const path = require('path');
const { Jimp } = require('jimp');
const fs = require('fs');
const cors = require('cors');


const app = express();
const upload = multer({ dest: path.join(__dirname, 'uploads/') });
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static(path.join(__dirname, '../frontend')));

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
});

// Upload + analyze color
app.post('/analyze-photo-upload', upload.single('photo'), async (req, res) => {
  try {
    const imagePath = req.file.path;
    const image = await Jimp.read(imagePath);

    let totalPixels = 0;
    let colorPixels = 0;

    image.scan(0, 0, image.bitmap.width, image.bitmap.height, function (x, y, idx) {
      const r = this.bitmap.data[idx + 0];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];

      totalPixels++;
      if (Math.abs(r - g) > 15 || Math.abs(r - b) > 15 || Math.abs(g - b) > 15) {
        colorPixels++;
      }
    });

    const colorRatio = (colorPixels / totalPixels) * 100;
    const isColorful = colorRatio > 10;

    fs.unlinkSync(imagePath);

    res.json({
      isColorful,
      colorRatio: colorRatio.toFixed(2) + "%",
      result: isColorful ? "✅ Colorful photo" : "⚪ Black and white photo"
    });
  } catch (err) {
    console.error('Error analyzing photo:', err.message);
    res.status(500).json({ error: 'Failed to analyze photo', detail: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
});
