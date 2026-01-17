import { useState } from 'react';
import { getBusinessCards } from '../utils/storage';
import { initGoogleAPI, requestGoogleAuth, createPresentationWithCards } from '../utils/googleSlides';

function GoogleSlidesExport() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [presentationUrl, setPresentationUrl] = useState(null);
  const [error, setError] = useState(null);

  const handleAuth = async () => {
    setLoading(true);
    setError(null);

    try {
      await initGoogleAPI();
      await requestGoogleAuth();
      setIsAuthenticated(true);
    } catch (err) {
      console.error('Authentication error:', err);
      setError('Failed to authenticate with Google. Please make sure you have set up Google OAuth credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);
    setError(null);
    setPresentationUrl(null);

    try {
      const cards = getBusinessCards();

      if (cards.length === 0) {
        alert('No business cards to export. Scan some cards first!');
        setLoading(false);
        return;
      }

      if (!isAuthenticated) {
        await handleAuth();
      }

      const result = await createPresentationWithCards(
        cards,
        `Business Cards - ${new Date().toLocaleDateString()}`
      );

      setPresentationUrl(result.url);
      alert('Successfully exported to Google Slides!');
    } catch (err) {
      console.error('Export error:', err);
      setError('Failed to export to Google Slides: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="google-slides-export">
      <h3>Export to Google Slides</h3>

      {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
        <div className="warning-box">
          <p><strong>⚠️ Google OAuth not configured</strong></p>
          <p>To enable Google Slides export, you need to:</p>
          <ol>
            <li>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a></li>
            <li>Create a new project or select an existing one</li>
            <li>Enable Google Slides API and Google Drive API</li>
            <li>Create OAuth 2.0 credentials (Web application)</li>
            <li>Add your local URLs to authorized JavaScript origins (e.g., http://localhost:5173)</li>
            <li>Copy the Client ID and add it to a .env file as VITE_GOOGLE_CLIENT_ID</li>
          </ol>
        </div>
      )}

      {import.meta.env.VITE_GOOGLE_CLIENT_ID && (
        <div>
          {!isAuthenticated ? (
            <button
              onClick={handleAuth}
              disabled={loading}
              className="btn btn-primary"
            >
              {loading ? 'Authenticating...' : 'Connect to Google'}
            </button>
          ) : (
            <div>
              <p className="success-text">✓ Connected to Google</p>
              <button
                onClick={handleExport}
                disabled={loading}
                className="btn btn-success"
              >
                {loading ? 'Exporting...' : 'Export All Cards to Google Slides'}
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="error-box">
          <p>{error}</p>
        </div>
      )}

      {presentationUrl && (
        <div className="success-box">
          <p>✓ Presentation created successfully!</p>
          <a href={presentationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-link">
            Open in Google Slides
          </a>
        </div>
      )}
    </div>
  );
}

export default GoogleSlidesExport;
