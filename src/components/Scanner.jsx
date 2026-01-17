import { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { extractTextFromImage, parseBusinessCard, guessIndustry } from '../utils/ocrService';
import { extractWithLLaVA, checkLLaVAServerStatus } from '../utils/aiService';
import { saveBusinessCard } from '../utils/storage';

function Scanner({ onCardScanned }) {
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [useCamera, setUseCamera] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [rawText, setRawText] = useState('');
  const [capturedImage, setCapturedImage] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [useLLaVA, setUseLLaVA] = useState(false);
  const [llavaAvailable, setLlavaAvailable] = useState(false);

  const webcamRef = useRef(null);
  const fileInputRef = useRef(null);

  // Check if LLaVA server is available on mount
  useEffect(() => {
    checkLLaVAServerStatus().then(status => {
      setLlavaAvailable(status.available);
      console.log('LLaVA status:', status);
    });
  }, []);

  const handleCameraError = (error) => {
    console.error('Camera error:', error);
    let errorMessage = 'Unable to access camera. ';

    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      errorMessage += 'Camera permission was denied. Please allow camera access in your browser settings.';
    } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
      errorMessage += 'No camera found on this device.';
    } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
      errorMessage += 'Camera is already in use by another application.';
    } else {
      errorMessage += 'Please check permissions or use Upload Image instead.';
    }

    setCameraError(errorMessage);
  };

  const handleCameraToggle = () => {
    setCameraError(null);
    setCameraReady(false);
    setUseCamera(!useCamera);
  };

  const handleCameraReady = () => {
    setCameraReady(true);
  };

  const handleImageCapture = async (imageFile) => {
    setScanning(true);
    setProgress(0);
    setExtractedData(null);

    try {
      let finalData;
      let text = '';

      if (useLLaVA && llavaAvailable) {
        // Use LLaVA AI recognition
        console.log('🤖 Using LLaVA AI for recognition...');
        const result = await extractWithLLaVA(imageFile, setProgress);
        console.log('🤖 AI Raw Response:', result.rawResponse);
        console.log('🤖 AI Extracted Data:', result.data);
        finalData = result.data;
        text = result.rawResponse || JSON.stringify(result.data);
        setRawText(text);

        // Guess industry
        const industry = guessIndustry(finalData.company, finalData.title, text);
        finalData.industry = industry;
        console.log('🤖 Final Data with Industry:', finalData);
      } else {
        // Use traditional OCR
        console.log('Using Tesseract OCR...');
        text = await extractTextFromImage(imageFile, setProgress);
        setRawText(text);

        const parsedData = parseBusinessCard(text);
        const industry = guessIndustry(parsedData.company, parsedData.title, text);

        finalData = {
          ...parsedData,
          industry
        };
      }

      setExtractedData(finalData);
      setScanning(false);

      return { data: finalData, imageFile };
    } catch (error) {
      console.error('Error processing image:', error);
      alert('Error processing image: ' + error.message);
      setScanning(false);
      return null;
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setCapturedImage(URL.createObjectURL(file));
    await handleImageCapture(file);
  };

  const captureFromWebcam = async () => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) return;

    setCapturedImage(imageSrc);

    // Convert base64 to File
    const blob = await fetch(imageSrc).then(r => r.blob());
    const file = new File([blob], `capture_${Date.now()}.jpg`, { type: 'image/jpeg' });

    await handleImageCapture(file);
  };

  const handleSave = async () => {
    if (!extractedData || !capturedImage) return;

    try {
      // Convert image URL back to File if needed
      let imageFile;
      if (capturedImage.startsWith('blob:')) {
        const blob = await fetch(capturedImage).then(r => r.blob());
        imageFile = new File([blob], `business_card_${Date.now()}.jpg`, { type: 'image/jpeg' });
      } else {
        const blob = await fetch(capturedImage).then(r => r.blob());
        imageFile = new File([blob], `business_card_${Date.now()}.jpg`, { type: 'image/jpeg' });
      }

      const savedCard = await saveBusinessCard(extractedData, imageFile);
      onCardScanned(savedCard);

      // Reset
      setExtractedData(null);
      setCapturedImage(null);
      setRawText('');
      setUseCamera(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error saving card:', error);
      alert('Error saving business card: ' + error.message);
    }
  };

  const handleEdit = (field, value) => {
    setExtractedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetScan = () => {
    setExtractedData(null);
    setCapturedImage(null);
    setRawText('');
    setUseCamera(false);
    setScanning(false);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="scanner">
      <h2>Scan Business Card</h2>

      {!extractedData && (
        <div className="scanner-input">
          {llavaAvailable && (
            <div style={{ textAlign: 'center', marginBottom: '20px', padding: '15px', background: '#e8f5e9', borderRadius: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={useLLaVA}
                  onChange={(e) => setUseLLaVA(e.target.checked)}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <span style={{ fontWeight: '600', fontSize: '16px' }}>
                  🤖 Use AI Recognition (LLaVA) - Better Accuracy!
                </span>
              </label>
              <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#666' }}>
                {useLLaVA ? '✅ AI mode enabled - Much better recognition!' : '📝 Using traditional OCR'}
              </p>
            </div>
          )}

          {!llavaAvailable && (
            <div style={{ textAlign: 'center', marginBottom: '20px', padding: '15px', background: '#fff3cd', borderRadius: '8px' }}>
              <p style={{ margin: '0', fontSize: '14px', color: '#856404' }}>
                💡 <strong>Want better accuracy?</strong> Start the LLaVA server for AI-powered recognition.
                <br/>
                <small>See llava-server/README.md for setup instructions</small>
              </p>
            </div>
          )}

          <div className="button-group">
            <button onClick={handleCameraToggle} className="btn btn-secondary">
              {useCamera ? 'Hide Camera' : 'Use Camera'}
            </button>
            <button onClick={() => fileInputRef.current?.click()} className="btn btn-primary">
              Upload Image
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />

          <p style={{ textAlign: 'center', color: '#666', margin: '10px 0', fontSize: '14px' }}>
            💡 On mobile? "Upload Image" will open your camera!
          </p>

          {useCamera && (
            <div className="webcam-container">
              {cameraError ? (
                <div className="error-box" style={{ marginTop: '20px' }}>
                  <p>{cameraError}</p>
                  <button onClick={() => { setUseCamera(false); setCameraError(null); }} className="btn btn-secondary">
                    Close Camera
                  </button>
                </div>
              ) : (
                <>
                  {!cameraReady && (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <p>🎥 Starting camera... Please allow camera access when prompted.</p>
                    </div>
                  )}
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    width="100%"
                    videoConstraints={{
                      facingMode: 'environment',
                      width: { ideal: 1280 },
                      height: { ideal: 720 }
                    }}
                    style={{
                      width: '100%',
                      maxWidth: '600px',
                      borderRadius: '8px',
                      display: cameraReady ? 'block' : 'none'
                    }}
                    onUserMedia={handleCameraReady}
                    onUserMediaError={handleCameraError}
                  />
                  {cameraReady && (
                    <button onClick={captureFromWebcam} className="btn btn-primary" style={{ marginTop: '10px' }}>
                      Capture Photo
                    </button>
                  )}
                </>
              )}
            </div>
          )}

          {scanning && (
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
              <span className="progress-text">{progress}% - Processing...</span>
            </div>
          )}

          {capturedImage && !scanning && !extractedData && (
            <div className="preview">
              <img src={capturedImage} alt="Captured" style={{ maxWidth: '100%', marginTop: '20px' }} />
            </div>
          )}
        </div>
      )}

      {extractedData && (
        <div className="extracted-data">
          <h3>Extracted Information</h3>

          {capturedImage && (
            <div className="preview-small">
              <img src={capturedImage} alt="Business Card" style={{ maxWidth: '300px', marginBottom: '20px' }} />
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label>Name:</label>
              <input
                type="text"
                value={extractedData.name}
                onChange={(e) => handleEdit('name', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Title:</label>
              <input
                type="text"
                value={extractedData.title}
                onChange={(e) => handleEdit('title', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Company:</label>
              <input
                type="text"
                value={extractedData.company}
                onChange={(e) => handleEdit('company', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Industry:</label>
              <input
                type="text"
                value={extractedData.industry}
                onChange={(e) => handleEdit('industry', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Email:</label>
              <input
                type="email"
                value={extractedData.email}
                onChange={(e) => handleEdit('email', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Phone:</label>
              <input
                type="tel"
                value={extractedData.phone}
                onChange={(e) => handleEdit('phone', e.target.value)}
              />
            </div>

            <div className="form-group full-width">
              <label>Address:</label>
              <input
                type="text"
                value={extractedData.address}
                onChange={(e) => handleEdit('address', e.target.value)}
              />
            </div>

            <div className="form-group full-width">
              <label>Website:</label>
              <input
                type="text"
                value={extractedData.website || ''}
                onChange={(e) => handleEdit('website', e.target.value)}
              />
            </div>
          </div>

          <details style={{ marginTop: '20px' }}>
            <summary>Raw OCR Text</summary>
            <pre style={{ background: '#f5f5f5', padding: '10px', marginTop: '10px' }}>{rawText}</pre>
          </details>

          <div className="button-group" style={{ marginTop: '20px' }}>
            <button onClick={handleSave} className="btn btn-success">
              Save Business Card
            </button>
            <button onClick={resetScan} className="btn btn-secondary">
              Scan Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Scanner;
