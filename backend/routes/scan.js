const express = require('express');
const profiles = require('../models/profiles');
const scanlogs = require('../models/scanlogs');

const router = express.Router();

const ALL_FIELDS = ['name', 'dateOfBirth', 'bloodType', 'allergies', 'medications', 'conditions', 'emergencyContactName', 'emergencyContactPhone'];

// GET /api/scan/:token — public endpoint, no auth required
router.get('/:token', (req, res) => {
  try {
    const db = req.app.locals.db;
    const profile = profiles.getByToken(db, req.params.token);
    if (!profile) return res.status(404).json({ error: 'Medical ID not found' });

    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    scanlogs.logScan(db, profile.id, ip);

    const publicFields = profile.publicFields || ALL_FIELDS;
    const publicData = { id: profile.id };
    ALL_FIELDS.forEach(field => {
      if (publicFields.includes(field)) {
        publicData[field] = profile[field];
      }
    });

    publicData.updatedAt = profile.updatedAt;

    res.json({ data: publicData });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch medical ID' });
  }
});

module.exports = router;
