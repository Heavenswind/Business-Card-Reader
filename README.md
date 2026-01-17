# Business Card Scanner

A React-based web application that scans business cards, extracts contact information using OCR, and exports data to Google Slides.

## Features

- **📷 Scan Business Cards**: Upload images or use your phone camera to capture business cards
- **🔍 OCR Text Extraction**: Automatically extracts text using Tesseract.js
- **📋 Smart Parsing**: Intelligently parses name, title, company, email, phone, address
- **🏢 Industry Detection**: Automatically guesses the industry based on company and title
- **💾 Local Storage**: Saves business cards with timestamps and notes
- **📤 Export Options**:
  - CSV export for all business cards
  - Google Slides integration to create presentations
- **📱 Mobile Friendly**: Access from your phone on the same network

## Getting Started

### Installation

1. Navigate to the project directory:
```bash
cd business-card-scanner
```

2. Install dependencies (already done):
```bash
npm install
```

### Running the App

Start the development server:
```bash
npm run dev
```

The app will be available at:
- **Local**: http://localhost:5173
- **Network**: http://[your-ip-address]:5173

To find your IP address:
- **Windows**: Open Command Prompt and run `ipconfig`, look for "IPv4 Address"
- **Mac/Linux**: Open Terminal and run `ifconfig` or `ip addr`

Then access the app from your phone using: `http://[your-ip]:5173`

## Google Slides Setup (Optional)

To enable Google Slides export:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the following APIs:
   - Google Slides API
   - Google Drive API
4. Go to "Credentials" → "Create Credentials" → "OAuth client ID"
5. Choose "Web application" as application type
6. Add authorized JavaScript origins:
   - `http://localhost:5173`
   - `http://[your-ip-address]:5173` (for phone access)
7. Copy the Client ID
8. Create a `.env` file in the project root (copy from `.env.example`):
```bash
VITE_GOOGLE_CLIENT_ID=your_client_id_here.apps.googleusercontent.com
```
9. Restart the dev server

## Usage

### Scanning a Business Card

1. Click on **"📷 Scan Card"** tab
2. Choose either:
   - **Upload Image**: Select a photo of a business card from your device
   - **Use Camera**: Take a photo directly (works great on phones!)
3. Wait for OCR processing (progress bar will show status)
4. Review and edit the extracted information
5. Click **"Save Business Card"**

### Managing Cards

1. Click on **"📋 View Cards"** tab
2. Search and filter by industry
3. Add notes to any card
4. Delete cards you no longer need
5. View all contact details and timestamps

### Exporting Data

1. Click on **"📤 Export"** tab
2. Choose export option:
   - **CSV**: Download all cards as a spreadsheet
   - **Google Slides**: Create a presentation with all cards (requires OAuth setup)

## Data Storage

- All business cards are stored in your browser's localStorage
- Images are saved as base64 data and automatically downloaded to your Downloads folder
- Each card includes:
  - Contact information (name, title, company, email, phone, address)
  - Industry classification
  - Timestamp of when it was scanned
  - Notes field for additional information
  - Original business card image

## Tech Stack

- **React + Vite**: Fast development and modern UI
- **Tesseract.js**: In-browser OCR (no backend required!)
- **react-webcam**: Camera capture functionality
- **Google APIs**: Slides and Drive integration
- **localStorage**: Client-side data persistence

## Mobile Access

To access from your phone:

1. Make sure your phone and PC are on the same Wi-Fi network
2. Start the dev server on your PC
3. Find your PC's IP address (see "Running the App" section)
4. Open your phone's browser and navigate to `http://[your-ip]:5173`
5. Use the camera to scan business cards directly!

## Tips

- For best OCR results, ensure the business card is well-lit and in focus
- The app works offline (except for Google Slides export)
- You can edit any extracted information before saving
- Use the notes field to add context or follow-up reminders
- Industry detection is automatic but can be manually corrected

## Troubleshooting

**OCR not working?**
- Ensure the image is clear and readable
- Try adjusting lighting or retaking the photo

**Can't access from phone?**
- Check that both devices are on the same network
- Verify the IP address is correct
- Check firewall settings on your PC

**Google Slides not working?**
- Verify OAuth credentials are set up correctly
- Check that the correct authorized origins are added
- Make sure APIs are enabled in Google Cloud Console

## License

MIT
