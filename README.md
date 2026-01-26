# Smart Photo Sorter

A web application that analyzes uploaded photos to determine if they are colorful or black and white using the [Jimp](https://github.com/jimp-dev/jimp) library.

## Features

- **Photo Upload**: Users can upload images via a simple web interface.
- **Color Analysis**: The backend analyzes the pixel data to calculate the percentage of colorful pixels.
- **Instant Feedback**: The result (Colorful vs B&W) is displayed immediately to the user.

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

1. Open `http://localhost:3000` in your browser.
2. Click "Choose File" to select an image.
3. Click "Analyze" to see the result.

## Project Structure

- `backend/`: Backend server files
  - `index.js`: Main server entry point
  - `routes/`: API route definitions
  - `controllers/`: Request handlers
  - `services/`: Business logic (image analysis, folder processing, zip creation)
  - `utils/`: Utilities and constants
  - `uploads/`: Temporary storage for uploaded files (not committed)
- `frontend/`: Frontend files (HTML, CSS, JS)
  - `index.html`: Main HTML file
  - `app.js`: Frontend JavaScript
  - `style.css`: Stylesheet

## License

ISC
