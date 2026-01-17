# Camera Troubleshooting Guide

## Camera Not Showing / Black Screen

### Quick Fix: Use "Upload Image" Button Instead!
On mobile devices, the **"Upload Image"** button will automatically open your camera app. This is often more reliable than the built-in webcam viewer.

**How it works:**
1. Click "Upload Image" button
2. On mobile, your camera app will open
3. Take a photo of the business card
4. The photo will automatically be processed

This is the **recommended method** for mobile devices!

---

## If You Want to Use the "Use Camera" Button

### Step 1: Check Browser Permissions

**On Desktop (Chrome/Edge):**
1. Look for a camera icon in the address bar
2. Click it and allow camera access
3. Refresh the page
4. Click "Use Camera" again

**On Mobile (Chrome/Safari):**
1. Go to browser settings
2. Find site permissions
3. Allow camera access for this site
4. Refresh the page

### Step 2: Common Issues

**Issue: "Unable to access camera" error**
- **Solution**: Grant camera permissions when prompted
- Check your browser settings for blocked permissions
- Try closing other apps that might be using the camera

**Issue: Black screen when camera opens**
- **Solution**:
  - Check if another app is using your camera
  - Try closing and reopening the browser
  - Use "Upload Image" instead (opens camera app directly)

**Issue: Camera not found**
- **Solution**:
  - Your device might not have a camera
  - Use "Upload Image" to select photos from gallery
  - Try a different browser

**Issue: HTTPS required (rare)**
- **Solution**:
  - Most modern browsers allow camera on localhost
  - If you see this error, use "Upload Image" instead

### Step 3: Browser-Specific Solutions

**Chrome:**
- Check chrome://settings/content/camera
- Make sure camera is not blocked globally
- Try incognito mode

**Safari (iOS):**
- Settings → Safari → Camera
- Allow website to access camera
- Note: Safari sometimes requires page reload

**Firefox:**
- Check about:preferences#privacy
- Ensure camera permissions are granted
- May need to restart browser

---

## Best Practices

### For Desktop Users:
- Use "Use Camera" button for live webcam
- Make sure you have good lighting
- Position business card clearly in frame

### For Mobile Users:
- **Use "Upload Image" button** (recommended)
- This opens your native camera app
- Better quality and easier to use
- Works on all mobile browsers

### For Best OCR Results:
1. Ensure good lighting (natural light is best)
2. Keep the business card flat
3. Fill the frame with the card
4. Avoid shadows and glare
5. Make sure text is in focus

---

## Still Not Working?

### Alternative Methods:

1. **Use Upload Image (Easiest)**
   - Works 100% of the time
   - Opens camera on mobile
   - No permissions needed

2. **Take Photo First**
   - Use your phone's camera app
   - Save the photo
   - Use "Upload Image" to select it

3. **Desktop: Use Phone Camera**
   - Access app from phone browser
   - Use "Upload Image" on phone
   - Camera will open automatically

---

## Technical Details

The "Use Camera" button uses the browser's WebRTC API which requires:
- Camera permissions
- Secure context (HTTPS or localhost)
- Camera not in use by another app

The "Upload Image" button uses the file input API which:
- Opens camera app on mobile (via `capture="environment"`)
- No special permissions needed
- More reliable cross-browser
- **Recommended for mobile use**

---

## Recommended Workflow

### On Mobile:
1. Click **"Upload Image"** ✓ (This opens your camera!)
2. Take photo
3. Review OCR results
4. Save card

### On Desktop with Webcam:
1. Click **"Use Camera"**
2. Allow permissions if prompted
3. Position card in frame
4. Click "Capture Photo"
5. Review and save

**Still having issues? Just use "Upload Image" - it works everywhere!**
