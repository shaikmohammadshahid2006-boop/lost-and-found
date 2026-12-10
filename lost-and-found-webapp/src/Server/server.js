const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const defaultAuthMiddleware = require('./authMiddleware');
const { createRateLimiter } = require('./rateLimiter');
const {
  ALLOWED_IMAGE_MIME_TYPES,
  validateFoundItemPayload,
  validateLostItemPayload,
  validateClaimPayload,
  findPotentialMatches,
} = require('./validators');

const VERCEL_ORIGIN_PATTERN = /^https:\/\/lost-and-found(?:-[a-z0-9-]+)?\.vercel\.app$/i;

function securityHeaders(_req, res, next) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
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
    isClaimed: Boolean(row.is_claimed),
    createdAt: row.created_at,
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
    createdAt: row.created_at,
  };
}

function mapCollectedItemRow(row) {
  return {
    _id: String(row.id),
    id: row.id,
    description: row.description,
    date: row.date,
    category: row.category,
    subcategory: row.subcategory,
    itemName: row.item_name,
    place: row.place,
    itemImage: row.item_image,
    claimedAt: row.claimed_at,
  };
}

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

function createApp({
  authMiddleware = defaultAuthMiddleware,
  generalLimiter = createRateLimiter({ windowMs: 60_000, max: 120 }),
  writeLimiter = createRateLimiter({ windowMs: 60_000, max: 30 }),
} = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const configuredOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean)
    : [];

  app.use(securityHeaders);
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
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
  app.use(generalLimiter);

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter(_req, file, cb) {
      if (!ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
        return cb(new Error('Only JPEG, PNG, WebP, or GIF images are allowed.'));
      }
      cb(null, true);
    },
  });

  function handleUpload(req, res, next) {
    upload.single('itemImage')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Invalid file upload' });
      }
      next();
    });
  }

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', service: 'Lost and Found API (Supabase)' });
  });

  app.post('/api/submitFoundItem', writeLimiter, authMiddleware, handleUpload, async (req, res) => {
    try {
      const { error: validationError, value } = validateFoundItemPayload(req.body);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const itemImage = await uploadImageToBucket(req.supabase, 'found-item-images', req.file);

      const { data, error } = await req.supabase
        .from('found_items')
        .insert([
          {
            user_id: req.user.id,
            ...value,
            item_image: itemImage,
          },
        ])
        .select('id')
        .single();

      if (error) {
        throw new Error(error.message);
      }

      res.status(200).json({ status: 'ok', id: String(data.id) });
    } catch (error) {
      console.error('Error submitting found item form:', error);
      res.status(500).json({ error: 'Unable to submit found item' });
    }
  });

  app.post('/api/submitLostItem', writeLimiter, authMiddleware, handleUpload, async (req, res) => {
    try {
      const { error: validationError, value } = validateLostItemPayload(req.body);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const itemImage = await uploadImageToBucket(req.supabase, 'lost-item-images', req.file);

      const { data, error } = await req.supabase
        .from('lost_items')
        .insert([
          {
            user_id: req.user.id,
            ...value,
            item_image: itemImage,
          },
        ])
        .select('id')
        .single();

      if (error) {
        throw new Error(error.message);
      }

      res.status(200).json({ status: 'ok', id: String(data.id) });
    } catch (error) {
      console.error('Error submitting lost item form:', error);
      res.status(500).json({ error: 'Unable to submit lost item' });
    }
  });

  app.post('/getAllItems', authMiddleware, async (req, res) => {
    try {
      const { data, error } = await req.supabase
        .from('found_items')
        .select('id, description, date, category, subcategory, item_name, place, owner_name, details, is_identifiable, item_image, is_claimed, created_at')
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

  app.post('/getLostItems', authMiddleware, async (req, res) => {
    try {
      const { data, error } = await req.supabase
        .from('lost_items')
        .select('id, description, date, phone, name, sap_id, category, subcategory, item_name, item_image, place, created_at')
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

  app.post('/claimItem/:id', writeLimiter, authMiddleware, async (req, res) => {
    try {
      const itemId = Number(req.params.id);
      if (!Number.isInteger(itemId) || itemId <= 0) {
        return res.status(400).json({ error: 'Invalid item id' });
      }

      const { error: validationError, value } = validateClaimPayload(req.body);
      if (validationError) {
        return res.status(400).json({ error: validationError });
      }

      const { data: item, error: fetchError } = await req.supabase
        .from('found_items')
        .select('id, description, date, category, subcategory, item_name, place, owner_name, details, is_identifiable, item_image')
        .eq('id', itemId)
        .eq('is_claimed', false)
        .maybeSingle();

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      if (!item) {
        return res.status(404).json({ error: 'Item not found or already claimed' });
      }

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
          is_identifiable: item.is_identifiable,
          item_image: item.item_image,
          ...value,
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

      res.status(200).json({ status: 'ok' });
    } catch (error) {
      console.error('Error claiming item:', error);
      res.status(500).json({ error: 'Unable to claim item' });
    }
  });

  app.get('/api/myActivity', authMiddleware, async (req, res) => {
    try {
      const [foundResult, lostResult, claimedResult] = await Promise.all([
        req.supabase
          .from('found_items')
          .select('id, description, date, category, subcategory, item_name, place, item_image, is_claimed, created_at')
          .eq('user_id', req.user.id)
          .order('created_at', { ascending: false }),
        req.supabase
          .from('lost_items')
          .select('id, description, date, phone, name, sap_id, category, subcategory, item_name, item_image, place, created_at')
          .eq('user_id', req.user.id)
          .order('created_at', { ascending: false }),
        req.supabase
          .from('collected_items')
          .select('id, description, date, category, subcategory, item_name, place, item_image, claimed_at')
          .eq('claimed_by', req.user.id)
          .order('claimed_at', { ascending: false }),
      ]);

      if (foundResult.error) throw new Error(foundResult.error.message);
      if (lostResult.error) throw new Error(lostResult.error.message);
      if (claimedResult.error) throw new Error(claimedResult.error.message);

      res.json({
        foundReports: (foundResult.data || []).map(mapFoundItemRow),
        lostReports: (lostResult.data || []).map(mapLostItemRow),
        claimedItems: (claimedResult.data || []).map(mapCollectedItemRow),
      });
    } catch (error) {
      console.error('Error fetching user activity:', error);
      res.status(500).json({ error: 'Unable to load your activity' });
    }
  });

  app.get('/api/matches', authMiddleware, async (req, res) => {
    try {
      const [lostResult, foundResult] = await Promise.all([
        req.supabase
          .from('lost_items')
          .select('id, description, date, category, subcategory, item_name, place')
          .order('created_at', { ascending: false })
          .limit(50),
        req.supabase
          .from('found_items')
          .select('id, description, date, category, subcategory, item_name, place, item_image')
          .eq('is_claimed', false)
          .order('created_at', { ascending: false })
          .limit(100),
      ]);

      if (lostResult.error) throw new Error(lostResult.error.message);
      if (foundResult.error) throw new Error(foundResult.error.message);

      const matches = findPotentialMatches(lostResult.data || [], foundResult.data || []);
      res.json({ matches });
    } catch (error) {
      console.error('Error computing matches:', error);
      res.status(500).json({ error: 'Unable to compute potential matches' });
    }
  });

  app.use('/feedback', writeLimiter, authMiddleware, require('./routes/feedback'));

  app.use('/foundItemImages', express.static(path.join(__dirname, 'foundItemImages')));
  app.use('/lostItemImages', express.static(path.join(__dirname, 'lostItemImages')));

  const buildDir = path.join(__dirname, '../../build');
  if (!process.env.VERCEL && fs.existsSync(path.join(buildDir, 'index.html'))) {
    app.use(express.static(buildDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(buildDir, 'index.html'));
    });
  } else {
    app.get('/', (_req, res) => {
      res.status(200).json({ status: 'ok', service: 'Lost and Found API (Supabase)' });
    });
  }

  return app;
}

let defaultApp = null;
if (process.env.NODE_ENV !== 'test') {
  defaultApp = createApp();
  const port = process.env.PORT || 5000;
  if (require.main === module) {
    defaultApp.listen(port, () => {
      console.log(`Server is running on port ${port} (connected to Supabase with JWT auth)`);
    });
  }
}

module.exports = defaultApp || createApp;
module.exports.createApp = createApp;
module.exports.mapFoundItemRow = mapFoundItemRow;
module.exports.mapLostItemRow = mapLostItemRow;
