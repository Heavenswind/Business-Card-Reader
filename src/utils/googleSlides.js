// Google Slides API integration
// NOTE: This requires OAuth 2.0 setup in Google Cloud Console

const SCOPES = 'https://www.googleapis.com/auth/presentations https://www.googleapis.com/auth/drive.file';

let tokenClient;
let accessToken = null;

export const initGoogleAPI = () => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => {
      tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        scope: SCOPES,
        callback: (response) => {
          if (response.access_token) {
            accessToken = response.access_token;
            resolve(true);
          }
        },
      });
      resolve(true);
    };
    document.body.appendChild(script);
  });
};

export const requestGoogleAuth = () => {
  return new Promise((resolve, reject) => {
    if (!tokenClient) {
      reject(new Error('Google API not initialized'));
      return;
    }

    tokenClient.callback = (response) => {
      if (response.error) {
        reject(response);
      } else {
        accessToken = response.access_token;
        resolve(accessToken);
      }
    };

    if (!accessToken) {
      tokenClient.requestAccessToken();
    } else {
      resolve(accessToken);
    }
  });
};

export const createPresentationWithCards = async (cards, presentationTitle = 'Business Cards') => {
  if (!accessToken) {
    await requestGoogleAuth();
  }

  try {
    // Create new presentation
    const createResponse = await fetch('https://slides.googleapis.com/v1/presentations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        title: presentationTitle
      })
    });

    const presentation = await createResponse.json();
    const presentationId = presentation.presentationId;

    // Add slides for each business card
    const requests = [];

    cards.forEach((card, index) => {
      // Create a new slide for each card (skip first slide as it's created by default)
      if (index > 0) {
        requests.push({
          createSlide: {
            slideLayoutReference: {
              predefinedLayout: 'BLANK'
            }
          }
        });
      }
    });

    if (requests.length > 0) {
      await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requests })
      });
    }

    // Get updated presentation with slide IDs
    const updatedPresentation = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      }
    }).then(res => res.json());

    // Add content to each slide
    const contentRequests = [];
    cards.forEach((card, index) => {
      const slideId = updatedPresentation.slides[index].objectId;

      const cardText = `${card.name}
${card.title}
${card.company}
Industry: ${card.industry}

Email: ${card.email}
Phone: ${card.phone}
Address: ${card.address}
${card.website ? 'Website: ' + card.website : ''}

Scanned: ${new Date(card.timestamp).toLocaleString()}
${card.notes ? 'Notes: ' + card.notes : ''}`;

      contentRequests.push({
        createShape: {
          objectId: `textBox_${index}`,
          shapeType: 'TEXT_BOX',
          elementProperties: {
            pageObjectId: slideId,
            size: {
              width: { magnitude: 400, unit: 'PT' },
              height: { magnitude: 300, unit: 'PT' }
            },
            transform: {
              scaleX: 1,
              scaleY: 1,
              translateX: 50,
              translateY: 50,
              unit: 'PT'
            }
          }
        }
      });

      contentRequests.push({
        insertText: {
          objectId: `textBox_${index}`,
          text: cardText
        }
      });
    });

    await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests: contentRequests })
    });

    return {
      presentationId,
      url: `https://docs.google.com/presentation/d/${presentationId}/edit`
    };
  } catch (error) {
    console.error('Error creating Google Slides presentation:', error);
    throw error;
  }
};

export const addCardToExistingPresentation = async (presentationId, card) => {
  if (!accessToken) {
    await requestGoogleAuth();
  }

  try {
    const requests = [
      {
        createSlide: {
          slideLayoutReference: {
            predefinedLayout: 'BLANK'
          }
        }
      }
    ];

    const response = await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests })
    });

    const result = await response.json();
    const newSlideId = result.replies[0].createSlide.objectId;

    const cardText = `${card.name}
${card.title}
${card.company}
Industry: ${card.industry}

Email: ${card.email}
Phone: ${card.phone}
Address: ${card.address}
${card.website ? 'Website: ' + card.website : ''}

Scanned: ${new Date(card.timestamp).toLocaleString()}
${card.notes ? 'Notes: ' + card.notes : ''}`;

    const contentRequests = [
      {
        createShape: {
          objectId: `textBox_${Date.now()}`,
          shapeType: 'TEXT_BOX',
          elementProperties: {
            pageObjectId: newSlideId,
            size: {
              width: { magnitude: 400, unit: 'PT' },
              height: { magnitude: 300, unit: 'PT' }
            },
            transform: {
              scaleX: 1,
              scaleY: 1,
              translateX: 50,
              translateY: 50,
              unit: 'PT'
            }
          }
        }
      }
    ];

    const textBoxId = `textBox_${Date.now()}`;
    contentRequests[0].createShape.objectId = textBoxId;

    await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ requests: contentRequests })
    });

    await fetch(`https://slides.googleapis.com/v1/presentations/${presentationId}:batchUpdate`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [{
          insertText: {
            objectId: textBoxId,
            text: cardText
          }
        }]
      })
    });

    return { success: true };
  } catch (error) {
    console.error('Error adding card to presentation:', error);
    throw error;
  }
};
