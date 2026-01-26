const express = require('express');
const multer = require('multer');
const path = require('path');
const { Jimp } = require('jimp');
const fs = require('fs');
const cors = require('cors');
const archiver = require('archiver');


const app = express();
const upload = multer({ dest: path.join(__dirname, 'uploads/') });
const PORT = process.env.PORT || 3000;

// Helper function to analyze if image is colorful
async function analyzeImageColor(imagePath) {
  try {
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
    return colorRatio > 10;
  } catch (err) {
    console.error(`Error analyzing ${imagePath}:`, err.message);
    return null;
  }
}

app.use(cors());
app.use(express.static(path.join(__dirname, '../frontend')));

// Root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend', 'index.html'));
});

// Upload + analyze color (single image)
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

// Process folder of images and separate into b&w and colorful folders, then create zip
app.post('/process-folder', upload.array('photos', 100), async (req, res) => {
  const tempOutputDir = path.join(__dirname, 'temp-sorted-output');
  const bAndWDir = path.join(tempOutputDir, 'b&w');
  const colorfulDir = path.join(tempOutputDir, 'colorful');
  
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Create temporary output directories
    if (fs.existsSync(tempOutputDir)) {
      fs.rmSync(tempOutputDir, { recursive: true, force: true });
    }
    fs.mkdirSync(tempOutputDir, { recursive: true });
    fs.mkdirSync(bAndWDir, { recursive: true });
    fs.mkdirSync(colorfulDir, { recursive: true });

    const results = {
      total: req.files.length,
      colorful: 0,
      blackAndWhite: 0,
      errors: 0,
      files: []
    };

    // Process each file
    for (const file of req.files) {
      const originalName = file.originalname;
      const imagePath = file.path;
      
      try {
        const isColorful = await analyzeImageColor(imagePath);
        
        if (isColorful === null) {
          results.errors++;
          results.files.push({ name: originalName, status: 'error', category: null });
          fs.unlinkSync(imagePath);
          continue;
        }

        // Determine destination folder
        const destDir = isColorful ? colorfulDir : bAndWDir;
        const destPath = path.join(destDir, originalName);

        // Copy file to appropriate folder
        fs.copyFileSync(imagePath, destPath);
        fs.unlinkSync(imagePath); // Delete temporary file

        // Update results
        if (isColorful) {
          results.colorful++;
        } else {
          results.blackAndWhite++;
        }

        results.files.push({
          name: originalName,
          status: 'success',
          category: isColorful ? 'colorful' : 'b&w'
        });
      } catch (err) {
        console.error(`Error processing ${originalName}:`, err.message);
        results.errors++;
        results.files.push({ name: originalName, status: 'error', category: null });
        try {
          if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    }

    // Create zip file
    const zipFileName = `sorted-photos-${Date.now()}.zip`;
    const zipFilePath = path.join(__dirname, 'uploads', zipFileName);
    
    // Ensure uploads directory exists
    if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
      fs.mkdirSync(path.join(__dirname, 'uploads'), { recursive: true });
    }

    return new Promise((resolve, reject) => {
      const output = fs.createWriteStream(zipFilePath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => {
        // Clean up temporary directory
        try {
          if (fs.existsSync(tempOutputDir)) {
            fs.rmSync(tempOutputDir, { recursive: true, force: true });
          }
        } catch (e) {
          console.error('Error cleaning up temp directory:', e);
        }

        res.json({
          success: true,
          message: `Processed ${results.total} files. ${results.colorful} colorful, ${results.blackAndWhite} black & white.`,
          zipFileName: zipFileName,
          downloadUrl: `/download-zip/${zipFileName}`,
          results: results
        });
        resolve();
      });

      archive.on('error', (err) => {
        console.error('Error creating zip:', err);
        // Clean up on error
        try {
          if (fs.existsSync(tempOutputDir)) {
            fs.rmSync(tempOutputDir, { recursive: true, force: true });
          }
        } catch (e) {}
        reject(err);
      });

      archive.pipe(output);
      
      // Add folders to zip
      archive.directory(bAndWDir, 'b&w');
      archive.directory(colorfulDir, 'colorful');
      
      archive.finalize();
    });
  } catch (err) {
    console.error('Error processing folder:', err.message);
    // Clean up on error
    try {
      if (fs.existsSync(tempOutputDir)) {
        fs.rmSync(tempOutputDir, { recursive: true, force: true });
      }
    } catch (e) {}
    res.status(500).json({ error: 'Failed to process folder', detail: err.message });
  }
});

// Download zip file endpoint
app.get('/download-zip/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, 'uploads', filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  // Set headers for file download
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  // Stream the file and delete it after sending
  const fileStream = fs.createReadStream(filePath);
  fileStream.pipe(res);

  fileStream.on('end', () => {
    // Delete the zip file after download
    setTimeout(() => {
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (err) {
        console.error('Error deleting zip file:', err);
      }
    }, 1000);
  });

  fileStream.on('error', (err) => {
    console.error('Error streaming file:', err);
    res.status(500).json({ error: 'Error downloading file' });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server listening on http://localhost:${PORT}`);
});
