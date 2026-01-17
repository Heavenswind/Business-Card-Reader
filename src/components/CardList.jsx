import { useState, useEffect } from 'react';
import { getBusinessCards, updateBusinessCardNotes, deleteBusinessCard } from '../utils/storage';

function CardList({ refresh }) {
  const [cards, setCards] = useState([]);
  const [editingNotes, setEditingNotes] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('All');

  useEffect(() => {
    loadCards();
  }, [refresh]);

  const loadCards = () => {
    const allCards = getBusinessCards();
    setCards(allCards);
  };

  const handleNotesEdit = (cardId) => {
    const card = cards.find(c => c.id === cardId);
    setEditingNotes(cardId);
    setNoteText(card.notes || '');
  };

  const handleNotesSave = (cardId) => {
    updateBusinessCardNotes(cardId, noteText);
    setEditingNotes(null);
    loadCards();
  };

  const handleDelete = (cardId) => {
    if (confirm('Are you sure you want to delete this business card?')) {
      deleteBusinessCard(cardId);
      loadCards();
    }
  };

  const industries = ['All', ...new Set(cards.map(c => c.industry))];

  const filteredCards = cards.filter(card => {
    const matchesSearch = searchTerm === '' ||
      Object.values(card).some(val =>
        String(val).toLowerCase().includes(searchTerm.toLowerCase())
      );

    const matchesIndustry = filterIndustry === 'All' || card.industry === filterIndustry;

    return matchesSearch && matchesIndustry;
  });

  return (
    <div className="card-list">
      <h2>Saved Business Cards ({cards.length})</h2>

      <div className="filters">
        <input
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />

        <select
          value={filterIndustry}
          onChange={(e) => setFilterIndustry(e.target.value)}
          className="filter-select"
        >
          {industries.map(industry => (
            <option key={industry} value={industry}>{industry}</option>
          ))}
        </select>
      </div>

      <div className="cards-grid">
        {filteredCards.length === 0 ? (
          <p className="no-cards">No business cards found. Scan your first card!</p>
        ) : (
          filteredCards.map(card => (
            <div key={card.id} className="business-card">
              {card.image && (
                <div className="card-image">
                  <img src={card.image} alt={card.name} />
                </div>
              )}

              <div className="card-details">
                <h3>{card.name}</h3>
                <p className="title">{card.title}</p>
                <p className="company">{card.company}</p>
                <p className="industry">
                  <span className="badge">{card.industry}</span>
                </p>

                <div className="contact-info">
                  {card.email && (
                    <p>
                      <strong>Email:</strong>{' '}
                      <a href={`mailto:${card.email}`}>{card.email}</a>
                    </p>
                  )}
                  {card.phone && (
                    <p>
                      <strong>Phone:</strong>{' '}
                      <a href={`tel:${card.phone}`}>{card.phone}</a>
                    </p>
                  )}
                  {card.address && (
                    <p>
                      <strong>Address:</strong> {card.address}
                    </p>
                  )}
                  {card.website && (
                    <p>
                      <strong>Website:</strong>{' '}
                      <a href={card.website.startsWith('http') ? card.website : `https://${card.website}`} target="_blank" rel="noopener noreferrer">
                        {card.website}
                      </a>
                    </p>
                  )}
                </div>

                <p className="timestamp">
                  <strong>Scanned:</strong> {new Date(card.timestamp).toLocaleString()}
                </p>

                <div className="notes-section">
                  {editingNotes === card.id ? (
                    <div>
                      <textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Add notes..."
                        rows="3"
                      />
                      <div className="button-group">
                        <button onClick={() => handleNotesSave(card.id)} className="btn btn-sm btn-success">
                          Save
                        </button>
                        <button onClick={() => setEditingNotes(null)} className="btn btn-sm btn-secondary">
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      {card.notes ? (
                        <p className="notes-text"><strong>Notes:</strong> {card.notes}</p>
                      ) : (
                        <p className="notes-placeholder">No notes</p>
                      )}
                      <button onClick={() => handleNotesEdit(card.id)} className="btn btn-sm btn-secondary">
                        {card.notes ? 'Edit Notes' : 'Add Notes'}
                      </button>
                    </div>
                  )}
                </div>

                <div className="card-actions">
                  <button onClick={() => handleDelete(card.id)} className="btn btn-sm btn-danger">
                    Delete
                  </button>
                </div>

                <p style={{fontSize: '0.8em', color: '#666', marginTop: '10px'}}>
                  💾 Image downloaded to your device
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default CardList;
