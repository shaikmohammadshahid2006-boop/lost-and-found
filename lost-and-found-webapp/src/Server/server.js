const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const authenticateRequest = require('./authMiddleware');

const app = express();

const configuredOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
  : [];

const VERCEL_ORIGIN_PATTERN = /^https:\/\/lost-and-found(?:-[a-z0-9-]+)?\.vercel\.app$/i;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        origin === 'http://localhost:3000' ||
        configuredOrigins.includes(origin) ||
        VERCEL_ORIGIN_PATTERN.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

async function uploadImageToBucket(client, bucket, file) {
  if (!file) {
    return null;
  }

  const ext = path.extname(file.originalname || '') || '.jpg';
  const filePath = `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

  const { error: uploadError } = await client.storage
    .from(bucket)
    .upload(filePath, file.buffer, {
      contentType: file.mimetype || 'image/jpeg',
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`Storage upload failed: ${uploadError.message}`);
  }

  const { data } = client.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
}

function mapFoundItemRow(row) {
  return {
    _id: String(row.id),
    id: row.id,
    description: row.description,
    date: row.date,
    category: row.category,
    subcategory: row.subcategory,
    itemName: row.item_name,
    place: row.place,
    ownerName: row.owner_name,
    details: row.details,
    isIdentifiable: row.is_identifiable,
    itemImage: row.item_image,
  };
}

function mapLostItemRow(row) {
  return {
    _id: String(row.id),
    id: row.id,
    description: row.description,
    date: row.date,
    phone: row.phone,
    name: row.name,
    sapId: row.sap_id,
    category: row.category,
    subcategory: row.subcategory,
    itemName: row.item_name,
    itemImage: row.item_image,
    place: row.place,
  };
}

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'Lost and Found API (Supabase)' });
});

// Handle found item form submission with image upload (authenticated)
app.post('/api/submitFoundItem', authenticateRequest, upload.single('itemImage'), async (req, res) => {
  try {
    const {
      description,
      date,
      category,
      subcategory,
      itemName,
      place,
      ownerName,
      details,
      isIdentifiable,
    } = req.body;

    const itemImage = await uploadImageToBucket(req.supabase, 'found-item-images', req.file);

    const { error } = await req.supabase.from('found_items').insert([
      {
        user_id: req.user.id,
        description: description || '',
        date: date || '',
        category: category || '',
        subcategory: subcategory || '',
        item_name: itemName || '',
        place: place || '',
        owner_name: ownerName || '',
        details: details || '',
        is_identifiable: isIdentifiable === true || isIdentifiable === 'true',
        item_image: itemImage,
      },
    ]);

    if (error) {
      throw new Error(error.message);
    }

    res.sendStatus(200);
  } catch (error) {
    console.error('Error submitting found item form:', error);
    res.sendStatus(500);
  }
});

// Handle lost item form submission with image upload (authenticated)
app.post('/api/submitLostItem', authenticateRequest, upload.single('itemImage'), async (req, res) => {
  try {
    const { description, date, phone, name, sapId, category, subcategory, itemName, place } = req.body;
    const itemImage = await uploadImageToBucket(req.supabase, 'lost-item-images', req.file);

    const { error } = await req.supabase.from('lost_items').insert([
      {
        user_id: req.user.id,
        description: description || '',
        date: date || '',
        phone: phone || '',
        name: name || '',
        sap_id: sapId || '',
        category: category || '',
        subcategory: subcategory || '',
        item_name: itemName || '',
        item_image: itemImage,
        place: place || '',
      },
    ]);

    if (error) {
      throw new Error(error.message);
    }

    res.sendStatus(200);
  } catch (error) {
    console.error('Error submitting lost item form:', error);
    res.sendStatus(500);
  }
});

// Fetch all unclaimed found items (authenticated)
app.post('/getAllItems', authenticateRequest, async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('found_items')
      .select('*')
      .eq('is_claimed', false)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    res.json((data || []).map(mapFoundItemRow));
  } catch (error) {
    console.error('Error fetching found items:', error);
    res.status(500).json({ error: error.message });
  }
});

// Fetch all lost items (authenticated)
app.post('/getLostItems', authenticateRequest, async (req, res) => {
  try {
    const { data, error } = await req.supabase
      .from('lost_items')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    res.json((data || []).map(mapLostItemRow));
  } catch (error) {
    console.error('Error fetching lost items:', error);
    res.status(500).json({ error: error.message });
  }
});

// Claim an available found item (authenticated)
app.post('/claimItem/:id', authenticateRequest, async (req, res) => {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isFinite(itemId)) {
      return res.status(400).json({ message: 'Invalid item id' });
    }

    const { data: item, error: fetchError } = await req.supabase
      .from('found_items')
      .select('*')
      .eq('id', itemId)
      .eq('is_claimed', false)
      .maybeSingle();

    if (fetchError) {
      throw new Error(fetchError.message);
    }

    if (!item) {
      return res.status(404).json({ message: 'Item not found or already claimed' });
    }

    const { details, name, email, sapId, branch, year, contactNumber } = req.body;

    const { error: insertError } = await req.supabase.from('collected_items').insert([
      {
        claimed_by: req.user.id,
        description: item.description,
        date: item.date,
        category: item.category,
        subcategory: item.subcategory,
        item_name: item.item_name,
        place: item.place,
        owner_name: item.owner_name,
        details: details || item.details,
        is_identifiable: item.is_identifiable,
        item_image: item.item_image,
        name,
        email,
        sap_id: sapId,
        branch: branch || '',
        year: year || '',
        contact_number: contactNumber,
      },
    ]);

    if (insertError) {
      throw new Error(insertError.message);
    }

    const { error: updateError } = await req.supabase
      .from('found_items')
      .update({ is_claimed: true, claimed_by: req.user.id })
      .eq('id', itemId)
      .eq('is_claimed', false);

    if (updateError) {
      throw new Error(updateError.message);
    }

    res.sendStatus(200);
  } catch (error) {
    console.error('Error claiming item:', error);
    res.sendStatus(500);
  }
});

// Authenticated feedback route
app.use('/feedback', authenticateRequest, require('./routes/feedback'));

// Local image fallback if any legacy files exist
app.use('/foundItemImages', express.static(path.join(__dirname, 'foundItemImages')));
app.use('/lostItemImages', express.static(path.join(__dirname, 'lostItemImages')));

// Serve React production build when running as a standalone Node server (not on Vercel)
const buildDir = path.join(__dirname, '../../build');
if (!process.env.VERCEL && fs.existsSync(path.join(buildDir, 'index.html'))) {
  app.use(express.static(buildDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(buildDir, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'Lost and Found API (Supabase)' });
  });
}

const port = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server is running on port ${port} (connected to Supabase with JWT auth)`);
  });
}

module.exports = app;
