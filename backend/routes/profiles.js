const express = require('express');
const crypto = require('crypto');
const QRCode = require('qrcode');
const profiles = require('../models/profiles');
const scanlogs = require('../models/scanlogs');

const router = express.Router();

function generateToken() {
  return crypto.randomBytes(16).toString('hex');
}

// GET /api/profiles
router.get('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const all = profiles.getAll(db);
    const withCounts = all.map(p => ({
      ...p,
      scanCount: scanlogs.getCountByProfileId(db, p.id),
    }));
    res.json({ data: withCounts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profiles' });
  }
});

// GET /api/profiles/:id
router.get('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const profile = profiles.getById(db, req.params.id);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const scanCount = scanlogs.getCountByProfileId(db, profile.id);
    res.json({ data: { ...profile, scanCount } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// POST /api/profiles
router.post('/', (req, res) => {
  try {
    const db = req.app.locals.db;
    const { name, dateOfBirth, bloodType, allergies, medications, conditions, emergencyContactName, emergencyContactPhone, publicFields } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const profile = profiles.create(db, {
      name: name.trim(),
      dateOfBirth: dateOfBirth || null,
      bloodType: bloodType || null,
      allergies: Array.isArray(allergies) ? allergies : [],
      medications: Array.isArray(medications) ? medications : [],
      conditions: Array.isArray(conditions) ? conditions : [],
      emergencyContactName: emergencyContactName || null,
      emergencyContactPhone: emergencyContactPhone || null,
      publicFields: Array.isArray(publicFields) ? publicFields : ['name', 'dateOfBirth', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone'],
      scanToken: generateToken(),
    });

    res.status(201).json({ data: profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create profile' });
  }
});

// PUT /api/profiles/:id
router.put('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const existing = profiles.getById(db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Profile not found' });

    const { name, dateOfBirth, bloodType, allergies, medications, conditions, emergencyContactName, emergencyContactPhone, publicFields } = req.body;

    if (name !== undefined && (!name || !name.trim())) {
      return res.status(400).json({ error: 'Name cannot be empty' });
    }

    const updated = profiles.update(db, req.params.id, {
      ...(name !== undefined && { name: name.trim() }),
      ...(dateOfBirth !== undefined && { dateOfBirth }),
      ...(bloodType !== undefined && { bloodType }),
      ...(allergies !== undefined && { allergies: Array.isArray(allergies) ? allergies : [] }),
      ...(medications !== undefined && { medications: Array.isArray(medications) ? medications : [] }),
      ...(conditions !== undefined && { conditions: Array.isArray(conditions) ? conditions : [] }),
      ...(emergencyContactName !== undefined && { emergencyContactName }),
      ...(emergencyContactPhone !== undefined && { emergencyContactPhone }),
      ...(publicFields !== undefined && { publicFields: Array.isArray(publicFields) ? publicFields : [] }),
    });

    res.json({ data: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// DELETE /api/profiles/:id
router.delete('/:id', (req, res) => {
  try {
    const db = req.app.locals.db;
    const existing = profiles.getById(db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Profile not found' });
    profiles.remove(db, req.params.id);
    res.json({ data: { message: 'Profile deleted' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete profile' });
  }
});

// GET /api/profiles/:id/qr
router.get('/:id/qr', async (req, res) => {
  try {
    const db = req.app.locals.db;
    const profile = profiles.getById(db, req.params.id);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const scanUrl = `${frontendUrl}/scan/${profile.scanToken}`;

    const buffer = await QRCode.toBuffer(scanUrl, {
      type: 'png',
      width: 400,
      margin: 2,
      color: { dark: '#111827', light: '#FFFFFF' },
    });

    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(buffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// GET /api/profiles/:id/scans
router.get('/:id/scans', (req, res) => {
  try {
    const db = req.app.locals.db;
    const profile = profiles.getById(db, req.params.id);
    if (!profile) return res.status(404).json({ error: 'Profile not found' });
    const logs = scanlogs.getRecentByProfileId(db, req.params.id, 20);
    const count = scanlogs.getCountByProfileId(db, req.params.id);
    res.json({ data: { logs, count } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch scan logs' });
  }
});

module.exports = router;
