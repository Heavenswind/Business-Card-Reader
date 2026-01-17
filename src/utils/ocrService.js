import Tesseract from 'tesseract.js';

export const extractTextFromImage = async (imageFile, onProgress) => {
  try {
    const result = await Tesseract.recognize(
      imageFile,
      'eng',
      {
        logger: (m) => {
          if (onProgress && m.status === 'recognizing text') {
            onProgress(Math.round(m.progress * 100));
          }
        },
        tessedit_pageseg_mode: Tesseract.PSM.AUTO,
        tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@.-_+()/ ,',
      }
    );

    console.log('OCR Raw Text:', result.data.text);
    console.log('OCR Confidence:', result.data.confidence);

    return result.data.text;
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error('Failed to extract text from image');
  }
};

export const parseBusinessCard = (text) => {
  const lines = text.split('\n').filter(line => line.trim().length > 0);

  // Enhanced regex patterns
  const emailRegex = /[\w._%+-]+@[\w.-]+\.[a-zA-Z]{2,}/gi;
  const phoneRegex = /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4}|\+?\d{1,3}[-.\s]?\d{1,14}/g;
  const urlRegex = /((?:https?:\/\/)?(?:www\.)?[\w-]+\.[\w.-]+(?:\/[\w.-]*)*)/gi;
  const zipCodeRegex = /\b\d{5}(?:-\d{4})?\b/g;

  // Job title keywords
  const titleKeywords = [
    'ceo', 'cto', 'cfo', 'president', 'director', 'manager', 'senior', 'junior',
    'lead', 'head', 'chief', 'officer', 'coordinator', 'specialist', 'consultant',
    'engineer', 'developer', 'designer', 'analyst', 'accountant', 'architect',
    'associate', 'assistant', 'vp', 'vice president', 'founder', 'owner', 'partner'
  ];

  let name = '';
  let title = '';
  let company = '';
  let email = '';
  let phone = '';
  let address = '';
  let website = '';

  // Extract all emails
  const emails = text.match(emailRegex);
  if (emails && emails.length > 0) {
    email = emails[0].trim();
  }

  // Extract all phone numbers
  const phones = text.match(phoneRegex);
  if (phones && phones.length > 0) {
    // Find the longest phone number (usually the most complete)
    phone = phones.reduce((a, b) => a.length > b.length ? a : b).trim();
  }

  // Extract all websites
  const urls = text.match(urlRegex);
  if (urls && urls.length > 0) {
    website = urls[0].trim();
  }

  // Remove lines with just contact info for better parsing
  const cleanedLines = lines.filter(line => {
    const hasEmail = emailRegex.test(line);
    const hasPhone = phoneRegex.test(line);
    const hasUrl = urlRegex.test(line);
    emailRegex.lastIndex = 0; // Reset regex
    phoneRegex.lastIndex = 0;
    urlRegex.lastIndex = 0;

    return !hasEmail && !hasPhone && !hasUrl && line.trim().length > 1;
  });

  console.log('Cleaned lines:', cleanedLines);

  // Identify name (usually first non-empty line, often all caps or title case)
  if (cleanedLines.length > 0) {
    // Name is usually the first line or a line with 2-4 words
    const nameCandidates = cleanedLines.filter(line => {
      const words = line.trim().split(/\s+/);
      return words.length >= 2 && words.length <= 4 &&
             !titleKeywords.some(keyword => line.toLowerCase().includes(keyword));
    });

    if (nameCandidates.length > 0) {
      name = nameCandidates[0].trim();
    } else {
      name = cleanedLines[0].trim();
    }
  }

  // Identify title (line containing title keywords)
  const titleLine = cleanedLines.find(line => {
    const lowerLine = line.toLowerCase();
    return titleKeywords.some(keyword => lowerLine.includes(keyword)) &&
           line !== name;
  });

  if (titleLine) {
    title = titleLine.trim();
  } else if (cleanedLines.length > 1 && cleanedLines[1] !== name) {
    // Fallback: second line is often the title
    title = cleanedLines[1].trim();
  }

  // Identify company (often has Inc, LLC, Corp, Ltd, or is a longer single line)
  const companyKeywords = ['inc', 'llc', 'corp', 'ltd', 'corporation', 'company', 'group', 'associates', 'partners'];
  const companyLine = cleanedLines.find(line => {
    const lowerLine = line.toLowerCase();
    return companyKeywords.some(keyword => lowerLine.includes(keyword)) &&
           line !== name && line !== title;
  });

  if (companyLine) {
    company = companyLine.trim();
  } else {
    // Fallback: find a line that's not name or title
    const companyCandidate = cleanedLines.find(line =>
      line !== name &&
      line !== title &&
      line.length > 3
    );
    if (companyCandidate) {
      company = companyCandidate.trim();
    }
  }

  // Extract address (look for street keywords, numbers, or zip codes)
  const addressKeywords = ['street', 'st.', 'st', 'avenue', 'ave', 'ave.', 'road', 'rd', 'rd.',
                           'boulevard', 'blvd', 'lane', 'ln', 'drive', 'dr', 'court', 'ct',
                           'suite', 'ste', 'floor', 'building', 'bldg', 'way', 'place', 'pl'];

  const addressLines = lines.filter(line => {
    const lowerLine = line.toLowerCase();
    const hasStreetKeyword = addressKeywords.some(keyword => lowerLine.includes(keyword));
    const hasZip = zipCodeRegex.test(line);
    const hasNumberAndComma = /\d+/.test(line) && line.includes(',');

    zipCodeRegex.lastIndex = 0; // Reset regex

    return (hasStreetKeyword || hasZip || hasNumberAndComma) &&
           line !== name && line !== title && line !== company;
  });

  if (addressLines.length > 0) {
    address = addressLines.join(', ').trim();
  }

  console.log('Parsed data:', { name, title, company, email, phone, address, website });

  return {
    name,
    title,
    company,
    email,
    phone,
    address: address || '',
    website
  };
};

export const guessIndustry = (company, title, text) => {
  const industries = {
    'Technology': ['software', 'tech', 'IT', 'developer', 'engineer', 'digital', 'cyber', 'cloud', 'data', 'AI', 'systems'],
    'Finance': ['bank', 'financial', 'investment', 'insurance', 'capital', 'wealth', 'accounting', 'CPA'],
    'Healthcare': ['medical', 'health', 'doctor', 'physician', 'hospital', 'clinic', 'pharma', 'care'],
    'Real Estate': ['real estate', 'realty', 'property', 'realtor', 'broker', 'homes'],
    'Legal': ['law', 'attorney', 'legal', 'lawyer', 'counsel', 'esq'],
    'Marketing': ['marketing', 'advertising', 'media', 'creative', 'brand', 'PR', 'communications'],
    'Consulting': ['consulting', 'consultant', 'advisory', 'advisors'],
    'Manufacturing': ['manufacturing', 'industrial', 'production', 'factory'],
    'Retail': ['retail', 'store', 'shop', 'merchant', 'sales'],
    'Education': ['education', 'school', 'university', 'teacher', 'professor', 'training'],
    'Construction': ['construction', 'builder', 'contractor', 'engineering'],
    'Hospitality': ['hotel', 'restaurant', 'hospitality', 'catering', 'food service']
  };

  const searchText = `${company} ${title} ${text}`.toLowerCase();

  for (const [industry, keywords] of Object.entries(industries)) {
    if (keywords.some(keyword => searchText.includes(keyword.toLowerCase()))) {
      return industry;
    }
  }

  return 'Other';
};
