# Quick Start Guide

## Your App is Running!

The Business Card Scanner is now running at:

- **On this PC**: http://localhost:5173
- **On your phone**: http://192.168.150.71:5173

## Next Steps

### 1. Access from Your Phone

1. Make sure your phone is on the same Wi-Fi network as this PC
2. Open your phone's browser
3. Navigate to: **http://192.168.150.71:5173**
4. Bookmark it for easy access!

### 2. Start Scanning Business Cards

1. Click the "📷 Scan Card" tab
2. Choose "Use Camera" to take a photo with your phone camera
3. Point at a business card and tap "Capture Photo"
4. Wait for OCR to process (you'll see a progress bar)
5. Review and edit the extracted information
6. Click "Save Business Card"

### 3. Manage Your Cards

- Go to "📋 View Cards" to see all saved cards
- Search by name, company, or any field
- Filter by industry
- Add notes to remember context
- Delete cards you no longer need

### 4. Export Your Data

**CSV Export** (Works immediately):
- Go to "📤 Export" tab
- Click "Download CSV"
- Open in Excel or Google Sheets

**Google Slides Export** (Requires setup):
- Follow the setup instructions in README.md
- Requires Google Cloud Console OAuth credentials
- Creates a presentation with all your business cards

## Tips for Best Results

### OCR Tips:
- Use good lighting (natural light works best)
- Keep the card flat and in focus
- Fill the frame with the card
- Avoid shadows and glare
- White backgrounds work best

### Workflow Tips:
- Scan cards immediately after receiving them
- Add notes with context (where you met, what you discussed)
- Review and correct OCR errors before saving
- Export to CSV regularly as a backup
- Use industry tags to organize your contacts

## Troubleshooting

**Can't access from phone?**
- Ensure both devices are on the same Wi-Fi
- Try disabling firewall temporarily
- Check the IP address hasn't changed (run `ipconfig` again)

**OCR not accurate?**
- Retake the photo with better lighting
- Ensure the card is in focus
- Manually edit any incorrect fields before saving

**App not loading?**
- Check that the dev server is still running
- Refresh the page
- Clear browser cache if needed

## Features at a Glance

- ✅ Camera capture from phone
- ✅ Upload existing photos
- ✅ OCR text extraction
- ✅ Smart contact parsing
- ✅ Industry detection
- ✅ Local storage with timestamps
- ✅ Notes field for each card
- ✅ Search and filter
- ✅ CSV export
- ✅ Google Slides integration (optional)
- ✅ Image downloads
- ✅ Mobile responsive

## Need Help?

Check the full [README.md](README.md) for detailed instructions and setup guides.

---

**Happy Scanning!** 📇
