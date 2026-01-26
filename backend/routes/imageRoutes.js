const express = require('express');
const multer = require('multer');
const path = require('path');
const imageController = require('../controllers/imageController');
const folderController = require('../controllers/folderController');
const { MAX_FILES } = require('../utils/constants');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({ dest: path.join(__dirname, '../uploads/') });

/**
 * Single image analysis route
 * POST /analyze-photo-upload
 */
router.post('/analyze-photo-upload', upload.single('photo'), (req, res) => {
  imageController.analyzeSingleImage(req, res);
});

/**
 * Folder processing route
 * POST /process-folder
 */
router.post('/process-folder', upload.array('photos', MAX_FILES), (req, res) => {
  folderController.processFolder(req, res);
});

/**
 * Zip download route
 * GET /download-zip/:filename
 */
router.get('/download-zip/:filename', (req, res) => {
  folderController.downloadZip(req, res);
});

module.exports = router;
