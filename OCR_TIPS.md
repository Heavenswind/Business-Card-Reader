# How to Get Better OCR Results

## 📸 Photo Tips for Best Recognition

### Lighting is Key
- ✅ **Use natural daylight** - Best results
- ✅ **Bright, even lighting** - No shadows
- ❌ Avoid dim lighting
- ❌ Avoid harsh shadows
- ❌ Avoid glare or reflections

### Card Position
- ✅ **Lay card flat** on a contrasting surface (white card on dark table, or vice versa)
- ✅ **Fill the frame** - Card should take up most of the photo
- ✅ **Straight on** - Camera parallel to card (not at an angle)
- ✅ **In focus** - Tap to focus on your phone
- ❌ Don't hold card in hand (hard to keep steady)
- ❌ Don't photograph at an angle

### Background
- ✅ **Plain, contrasting background** (white/light card = dark background, dark card = light background)
- ✅ **Clean surface** - No patterns or text visible
- ❌ Busy backgrounds confuse OCR
- ❌ Patterned tablecloths

### Distance
- ✅ **Close enough** to read all text clearly
- ✅ **Include all edges** of the card
- ❌ Too far away = blurry text
- ❌ Too close = text cut off

## 🎯 Perfect Photo Checklist

Before taking the photo:
1. ☐ Card is flat on a surface
2. ☐ Lighting is bright and even
3. ☐ No shadows on the card
4. ☐ Background is plain and contrasts with card
5. ☐ Camera is directly above, not angled
6. ☐ All text is clearly visible
7. ☐ No glare or reflections
8. ☐ Tap to focus on the text

## 🔍 What the OCR Looks For

The improved OCR now:
- ✅ Better identifies **names** (2-4 word combinations at the top)
- ✅ Recognizes **job titles** (CEO, Manager, Director, Developer, etc.)
- ✅ Finds **companies** (looks for Inc, LLC, Corp, Ltd, etc.)
- ✅ Extracts **emails** (improved pattern matching)
- ✅ Captures **phone numbers** (all formats including international)
- ✅ Detects **websites** (with or without http://)
- ✅ Locates **addresses** (street keywords, zip codes, numbers with commas)

## ⚙️ What Changed in the Update

### Better OCR Engine Settings
- Optimized character recognition
- Better handling of business card layouts
- Improved confidence scoring

### Smarter Parsing Logic
- **Name detection**: Looks for 2-4 word lines without job title keywords
- **Title detection**: Scans for keywords (CEO, Director, Manager, etc.)
- **Company detection**: Finds lines with Inc, LLC, Corp, Ltd, etc.
- **Email/Phone**: Enhanced regex patterns for better matching
- **Address**: Multiple detection strategies (street keywords, zip codes, number patterns)

### Console Logging
The app now logs to browser console:
- Raw OCR text
- OCR confidence score
- Cleaned lines
- Parsed data

**To view logs**: Open browser DevTools (F12) → Console tab while scanning

## 🎨 Example of Perfect Setup

```
Good Setup:
┌─────────────────────┐
│  Dark Table/Desk    │
│  ┌───────────────┐  │
│  │  JOHN DOE     │  │  ← White business card
│  │  CEO           │  │     on dark surface
│  │  Acme Corp    │  │
│  └───────────────┘  │
│                     │
└─────────────────────┘
    ↑
   Phone camera directly above
   with good lighting
```

## 🐛 Still Getting Bad Results?

### Check the Raw OCR Text
1. Open browser console (F12)
2. Scan a card
3. Look for "OCR Raw Text:" in console
4. This shows exactly what OCR sees

### Common Issues

**Issue: Text is jumbled or missing**
- Solution: Retake photo with better lighting and focus

**Issue: Numbers/letters swapped (0→O, 1→I)**
- Solution: Ensure text is in sharp focus
- These can be manually corrected before saving

**Issue: Name/Title/Company in wrong fields**
- Solution: Edit the fields before saving
- The parser uses heuristics but isn't perfect

**Issue: Everything is blank**
- Solution: OCR couldn't read anything
- Check lighting, focus, and card angle
- Make sure card text is dark on light background (or vice versa)

### Pro Tips

1. **Take multiple photos** if first doesn't work well
2. **Review raw text** in the dropdown to see what OCR read
3. **Edit before saving** - all fields are editable
4. **Use good contrast** - Black text on white card works best
5. **Keep it simple** - Remove card from wallet/holder first

## 📊 OCR Confidence Score

The app shows OCR confidence in the console:
- **90-100%**: Excellent - should be very accurate
- **70-89%**: Good - may need minor corrections
- **50-69%**: Fair - review carefully
- **Below 50%**: Poor - consider retaking photo

## 🚀 Quick Win

**For immediate better results:**
1. Place card on a plain surface
2. Turn on all room lights
3. Hold phone directly above card
4. Tap to focus on the text
5. Snap photo when text looks crisp

That's it! The improved OCR will handle the rest.
