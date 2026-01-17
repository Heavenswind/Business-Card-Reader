import { useState } from 'react';
import Scanner from './components/Scanner';
import CardList from './components/CardList';
import GoogleSlidesExport from './components/GoogleSlidesExport';
import { exportToCSV } from './utils/storage';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('scan');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCardScanned = () => {
    setRefreshKey(prev => prev + 1);
    setActiveTab('list');
  };

  const handleExportCSV = () => {
    try {
      exportToCSV();
      alert('CSV exported successfully!');
    } catch (error) {
      alert('Error exporting CSV: ' + error.message);
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>📇 Business Card Scanner</h1>
        <p>Scan, organize, and export your business card contacts</p>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-btn ${activeTab === 'scan' ? 'active' : ''}`}
          onClick={() => setActiveTab('scan')}
        >
          📷 Scan Card
        </button>
        <button
          className={`nav-btn ${activeTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveTab('list')}
        >
          📋 View Cards
        </button>
        <button
          className={`nav-btn ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          📤 Export
        </button>
      </nav>

      <main className="app-content">
        {activeTab === 'scan' && <Scanner onCardScanned={handleCardScanned} />}

        {activeTab === 'list' && <CardList refresh={refreshKey} />}

        {activeTab === 'export' && (
          <div className="export-section">
            <h2>Export Options</h2>

            <div className="export-option">
              <h3>Export to CSV</h3>
              <p>Download all business cards as a CSV file</p>
              <button onClick={handleExportCSV} className="btn btn-primary">
                Download CSV
              </button>
            </div>

            <div className="export-option">
              <GoogleSlidesExport />
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>Made with ❤️ using React + Tesseract.js</p>
      </footer>
    </div>
  );
}

export default App;
