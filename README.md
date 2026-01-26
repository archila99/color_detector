# Smart Photo Sorter

A web application that analyzes uploaded photos to determine if they are colorful or black and white using the [Jimp](https://github.com/jimp-dev/jimp) library.

## Features

- **Single Photo Analysis**: Upload a single image to determine if it's colorful or black & white
- **Batch Folder Processing**: Upload a folder of images to automatically sort them
- **Color Analysis**: Analyzes pixel data to calculate the percentage of colorful pixels
- **Automatic Sorting**: Separates images into "colorful" and "b&w" folders
- **ZIP Download**: Download sorted images as a ZIP file
- **Instant Feedback**: Results displayed immediately with detailed file information

## Tech Stack

- **Frontend**: HTML, CSS, Vanilla JavaScript
- **Backend**: Node.js, Express
- **Image Processing**: Jimp
- **File Handling**: Multer

## Installation

1. Clone the repository:
   ```bash
   git clone <repository_url>
   cd smart-photo-sorter
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the server:
   ```bash
   npm start
   ```
   Or for development:
   ```bash
   npm run dev
   ```
   The server will run on `http://localhost:3000`.

## Usage

### Single Photo Analysis
1. Open `http://localhost:3000` in your browser.
2. In the "Single Photo Analysis" section, click "Choose File" to select an image.
3. Click "Analyze Photo" to see the result.

### Folder Processing
1. In the "Folder Processing" section, click the file input to select a folder.
2. Select a folder containing JPG/PNG images.
3. Click "Process Folder" to analyze and sort all images.
4. Once processing is complete, click "Download Sorted Folder (ZIP)" to download the sorted images.

## Project Structure

```
smart-photo-sorter/
├── backend/
│   ├── index.js              # Main server entry point
│   ├── routes/               # API route definitions
│   │   └── imageRoutes.js
│   ├── controllers/          # Request handlers
│   │   ├── imageController.js
│   │   └── folderController.js
│   ├── services/             # Business logic
│   │   ├── imageAnalysisService.js
│   │   ├── folderProcessingService.js
│   │   └── zipService.js
│   ├── utils/                # Utilities and constants
│   │   ├── constants.js
│   │   └── fileOperations.js
│   └── uploads/              # Temporary storage (not committed)
├── frontend/
│   ├── index.html            # Main HTML file
│   ├── js/                   # JavaScript modules
│   │   ├── constants.js      # Frontend constants
│   │   ├── utils.js          # Utility functions
│   │   ├── api.js            # API communication
│   │   ├── imageAnalyzer.js  # Single image analysis
│   │   └── folderProcessor.js # Folder processing
│   └── css/                  # Stylesheets
│       ├── main.css          # Base styles
│       └── components.css    # Component styles
└── package.json
```

## Deployment

This app is ready to deploy to Render. See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy to Render

1. Push your code to GitHub
2. Go to https://dashboard.render.com
3. Create a new Web Service
4. Connect your GitHub repository
5. Use these settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node

The app will automatically detect the environment and use the correct API URLs.

## License

ISC
