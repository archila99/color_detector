# Backend Architecture

This document describes the refactored backend architecture for improved readability, maintainability, and extensibility.

## Directory Structure

```
backend/
├── index.js                    # Main entry point
├── routes/
│   └── imageRoutes.js         # API route definitions
├── controllers/
│   ├── imageController.js     # Single image analysis controller
│   └── folderController.js   # Folder processing controller
├── services/
│   ├── imageAnalysisService.js      # Image color analysis logic
│   ├── folderProcessingService.js  # Batch image processing
│   └── zipService.js              # Zip file creation
└── utils/
    ├── constants.js          # Application constants
    └── fileOperations.js     # File system utilities
```

## Architecture Overview

### **Layered Architecture**

1. **Routes Layer** (`routes/`)
   - Defines API endpoints
   - Handles request routing
   - Configures middleware (multer for file uploads)

2. **Controllers Layer** (`controllers/`)
   - Handles HTTP requests and responses
   - Validates input
   - Calls appropriate services
   - Returns formatted responses

3. **Services Layer** (`services/`)
   - Contains business logic
   - Reusable across different controllers
   - Handles complex operations

4. **Utils Layer** (`utils/`)
   - Shared utilities and constants
   - Helper functions
   - Configuration values

## Key Components

### Services

#### `imageAnalysisService.js`
- **Purpose**: Analyzes images to determine if they're colorful or black & white
- **Methods**:
  - `analyzeImageColor(imagePath)` - Returns boolean (colorful/b&w)
  - `analyzeImageDetailed(imagePath)` - Returns detailed analysis with ratio

#### `folderProcessingService.js`
- **Purpose**: Processes multiple images and organizes them
- **Methods**:
  - `processImages(files, baseDir)` - Processes batch of images
  - `createZipFile(directories, uploadsDir)` - Creates zip from sorted folders
  - `cleanup(tempDir)` - Cleans up temporary files

#### `zipService.js`
- **Purpose**: Handles zip file creation
- **Methods**:
  - `createZipFromDirectories(sourceDir, outputPath, options)` - Creates zip
  - `generateZipFileName(prefix)` - Generates unique filename

### Controllers

#### `imageController.js`
- Handles single image upload and analysis
- Route: `POST /analyze-photo-upload`

#### `folderController.js`
- Handles folder processing and zip downloads
- Routes:
  - `POST /process-folder`
  - `GET /download-zip/:filename`

### Utilities

#### `constants.js`
- Centralized configuration
- Color thresholds
- Folder names
- Messages
- Limits

#### `fileOperations.js`
- Safe file operations
- Directory management
- File cleanup

## Benefits of This Architecture

### ✅ **Readability**
- Clear separation of concerns
- Each file has a single responsibility
- Easy to understand code flow

### ✅ **Maintainability**
- Easy to locate specific functionality
- Changes are isolated to relevant modules
- Consistent code structure

### ✅ **Extensibility**
- Easy to add new features:
  - New routes → Add to `routes/`
  - New controllers → Add to `controllers/`
  - New services → Add to `services/`
- Services can be reused across controllers
- Constants can be updated in one place

### ✅ **Testability**
- Services can be tested independently
- Controllers can be mocked easily
- Clear dependencies

## Adding New Features

### Example: Add a new image filter feature

1. **Add service method** (`services/imageAnalysisService.js`):
   ```javascript
   async applyFilter(imagePath, filterType) {
     // Filter logic
   }
   ```

2. **Add controller method** (`controllers/imageController.js`):
   ```javascript
   async applyFilter(req, res) {
     // Call service
     // Return response
   }
   ```

3. **Add route** (`routes/imageRoutes.js`):
   ```javascript
   router.post('/apply-filter', upload.single('photo'), (req, res) => {
     imageController.applyFilter(req, res);
   });
   ```

## Code Quality Improvements

- ✅ JSDoc comments for all functions
- ✅ Consistent error handling
- ✅ Proper async/await usage
- ✅ Centralized constants
- ✅ Reusable utility functions
- ✅ Clean separation of concerns
