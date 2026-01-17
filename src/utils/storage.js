const STORAGE_KEY = 'business_cards';

export const saveBusinessCard = async (cardData, imageFile) => {
  try {
    // Convert image to base64 for download only (not stored in localStorage)
    const base64Image = await fileToBase64(imageFile);

    const card = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      ...cardData,
      // Don't store image in localStorage to avoid quota issues
      notes: ''
    };

    // Get existing cards
    const existingCards = getBusinessCards();
    existingCards.push(card);

    // Save to localStorage (without image)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existingCards));

    // Download image to user's device
    await downloadImage(base64Image, `business_card_${card.id}.png`);

    return card;
  } catch (error) {
    console.error('Error saving business card:', error);
    throw error;
  }
};

export const getBusinessCards = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error retrieving business cards:', error);
    return [];
  }
};

export const updateBusinessCardNotes = (cardId, notes) => {
  const cards = getBusinessCards();
  const updatedCards = cards.map(card =>
    card.id === cardId ? { ...card, notes } : card
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCards));
};

export const deleteBusinessCard = (cardId) => {
  const cards = getBusinessCards();
  const filteredCards = cards.filter(card => card.id !== cardId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filteredCards));
};

const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const downloadImage = (base64Data, filename) => {
  return new Promise((resolve) => {
    const link = document.createElement('a');
    link.href = base64Data;
    link.download = filename;
    link.click();
    resolve();
  });
};

export const exportToCSV = () => {
  const cards = getBusinessCards();

  const headers = ['Timestamp', 'Name', 'Title', 'Company', 'Industry', 'Email', 'Phone', 'Address', 'Website', 'Notes'];
  const rows = cards.map(card => [
    new Date(card.timestamp).toLocaleString(),
    card.name,
    card.title,
    card.company,
    card.industry,
    card.email,
    card.phone,
    card.address,
    card.website || '',
    card.notes
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `business_cards_${Date.now()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
