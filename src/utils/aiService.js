// AI-powered business card recognition using local LLaVA server

const LLAVA_SERVER_URL = import.meta.env.VITE_LLAVA_SERVER_URL || 'http://172.20.10.6:5000';

export const checkLLaVAServerStatus = async () => {
  try {
    const response = await fetch(`${LLAVA_SERVER_URL}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      return { available: false, error: 'Server not responding' };
    }

    const data = await response.json();
    return {
      available: data.model_loaded,
      device: data.device,
      status: data.status
    };
  } catch (error) {
    console.error('LLaVA server check failed:', error);
    return {
      available: false,
      error: error.message || 'Cannot connect to LLaVA server'
    };
  }
};

export const extractWithLLaVA = async (imageFile, onProgress) => {
  try {
    if (onProgress) onProgress(10);

    // Convert image to base64
    const base64Image = await fileToBase64(imageFile);

    if (onProgress) onProgress(30);

    console.log('Sending request to LLaVA server...');

    // Send to LLaVA server
    const response = await fetch(`${LLAVA_SERVER_URL}/analyze-business-card`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        image: base64Image
      }),
    });

    if (onProgress) onProgress(90);

    if (!response.ok) {
      throw new Error(`Server error: ${response.statusText}`);
    }

    const result = await response.json();

    if (onProgress) onProgress(100);

    console.log('LLaVA response:', result);

    if (!result.success) {
      throw new Error(result.error || 'Failed to analyze image');
    }

    // Extract data from response
    const cardData = result.data;

    // If there was an error in parsing, return the raw response
    if (cardData.error) {
      console.warn('LLaVA parsing error:', cardData);
      throw new Error(`LLaVA error: ${cardData.error}. Raw: ${cardData.raw_response}`);
    }

    // Ensure all required fields exist
    const extractedData = {
      name: cardData.name || '',
      title: cardData.title || '',
      company: cardData.company || '',
      email: cardData.email || '',
      phone: cardData.phone || '',
      address: cardData.address || '',
      website: cardData.website || ''
    };

    return {
      data: extractedData,
      rawResponse: result.raw_response,
      confidence: 'high' // LLaVA typically has high confidence
    };

  } catch (error) {
    console.error('LLaVA extraction error:', error);
    throw new Error(`LLaVA failed: ${error.message}`);
  }
};

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// Test function to check if LLaVA is working
export const testLLaVAServer = async () => {
  try {
    const status = await checkLLaVAServerStatus();
    console.log('LLaVA Server Status:', status);
    return status;
  } catch (error) {
    console.error('Test failed:', error);
    return { available: false, error: error.message };
  }
};
