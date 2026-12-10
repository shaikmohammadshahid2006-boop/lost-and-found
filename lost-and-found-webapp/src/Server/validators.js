const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanString(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function isValidEmail(email) {
  return typeof email === 'string' && EMAIL_REGEX.test(email.trim()) && email.trim().length <= 254;
}

function validateFoundItemPayload(body = {}) {
  const description = cleanString(body.description, 1000);
  const date = cleanString(body.date, 40);
  const category = cleanString(body.category, 100);
  const subcategory = cleanString(body.subcategory, 100);
  const itemName = cleanString(body.itemName, 120);
  const place = cleanString(body.place, 200);
  const ownerName = cleanString(body.ownerName, 120);
  const details = cleanString(body.details, 1000);
  const isIdentifiable = body.isIdentifiable === true || body.isIdentifiable === 'true';

  if (!description) {
    return { error: 'Description is required.' };
  }
  if (!date || !category || !subcategory || !place) {
    return { error: 'Date, category, subcategory, and place are required.' };
  }
  if (isIdentifiable && !ownerName) {
    return { error: 'Owner name is required when the item is marked identifiable.' };
  }

  return {
    value: {
      description,
      date,
      category,
      subcategory,
      item_name: itemName,
      place,
      owner_name: ownerName,
      details,
      is_identifiable: isIdentifiable,
    },
  };
}

function validateLostItemPayload(body = {}) {
  const description = cleanString(body.description, 1000);
  const date = cleanString(body.date, 40);
  const phone = cleanString(body.phone, 30);
  const name = cleanString(body.name, 120);
  const sapId = cleanString(body.sapId, 60);
  const category = cleanString(body.category, 100);
  const subcategory = cleanString(body.subcategory, 100);
  const itemName = cleanString(body.itemName, 120);
  const place = cleanString(body.place, 200);

  if (!description) {
    return { error: 'Description is required.' };
  }
  if (!date || !phone || !name || !category || !subcategory) {
    return { error: 'Date, phone, name, category, and subcategory are required.' };
  }

  return {
    value: {
      description,
      date,
      phone,
      name,
      sap_id: sapId,
      category,
      subcategory,
      item_name: itemName,
      place,
    },
  };
}

function validateClaimPayload(body = {}) {
  const details = cleanString(body.details, 1000);
  const name = cleanString(body.name, 120);
  const email = cleanString(body.email, 254).toLowerCase();
  const sapId = cleanString(body.sapId, 60);
  const branch = cleanString(body.branch, 100);
  const year = cleanString(body.year, 40);
  const contactNumber = cleanString(body.contactNumber, 30);

  if (!details || !name || !email || !sapId || !contactNumber) {
    return { error: 'Details, name, email, ID number, and contact number are required.' };
  }
  if (!isValidEmail(email)) {
    return { error: 'Please provide a valid email address.' };
  }

  return {
    value: {
      details,
      name,
      email,
      sap_id: sapId,
      branch,
      year,
      contact_number: contactNumber,
    },
  };
}

function validateFeedbackPayload(body = {}) {
  const email = cleanString(body.email, 254).toLowerCase();
  const feedback = cleanString(body.feedback, 2000);

  if (!isValidEmail(email)) {
    return { error: 'Please provide a valid email address.' };
  }
  if (!feedback) {
    return { error: 'Feedback message is required.' };
  }

  return { value: { email, feedback } };
}

function computeKeywordTokens(text = '') {
  return String(text)
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length >= 3);
}

/**
 * Scores potential matches between lost items and unclaimed found items.
 */
function findPotentialMatches(lostItems = [], foundItems = []) {
  const matches = [];

  for (const lost of lostItems) {
    const lostTokens = new Set([
      ...computeKeywordTokens(lost.description),
      ...computeKeywordTokens(lost.place),
      ...computeKeywordTokens(lost.item_name || lost.itemName),
    ]);

    for (const found of foundItems) {
      let score = 0;
      if (lost.category && found.category && lost.category.toLowerCase() === found.category.toLowerCase()) {
        score += 30;
      }
      if (
        lost.subcategory &&
        found.subcategory &&
        lost.subcategory.toLowerCase() === found.subcategory.toLowerCase()
      ) {
        score += 40;
      }

      const foundTokens = new Set([
        ...computeKeywordTokens(found.description),
        ...computeKeywordTokens(found.place),
        ...computeKeywordTokens(found.item_name || found.itemName),
      ]);

      let overlap = 0;
      for (const token of lostTokens) {
        if (foundTokens.has(token)) overlap += 1;
      }
      score += Math.min(30, overlap * 10);

      if (score >= 40) {
        matches.push({
          score,
          lostItemId: String(lost.id),
          foundItemId: String(found.id),
          category: found.category,
          subcategory: found.subcategory,
          lostDescription: lost.description,
          foundDescription: found.description,
          foundPlace: found.place,
          foundDate: found.date,
          foundImage: found.item_image || found.itemImage || null,
        });
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score).slice(0, 20);
}

module.exports = {
  ALLOWED_IMAGE_MIME_TYPES,
  cleanString,
  isValidEmail,
  validateFoundItemPayload,
  validateLostItemPayload,
  validateClaimPayload,
  validateFeedbackPayload,
  findPotentialMatches,
};
