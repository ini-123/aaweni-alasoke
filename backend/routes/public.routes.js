// What visitors can see: visible products, gallery, reviews, site settings.   (mounted at /api)
const express = require('express');
const { MODELS } = require('../models');
const contentService = require('../services/contentService');
const settingsService = require('../services/settingsService');
const { isDbConnected } = require('../config/db');
const { publicCache } = require('../middleware/cache');
const wrap = require('../utils/asyncHandler');

const router = express.Router();

// hosting services ping this to know the server is alive
router.get('/health', (req, res) => res.json({ ok: true, db: isDbConnected() }));

for (const name of Object.keys(MODELS)) {
  router.get(`/${name}`, publicCache, wrap(async (req, res) => res.json(await contentService.listPublic(name))));
}

router.get('/settings', publicCache, wrap(async (req, res) => res.json(await settingsService.getSettings())));

module.exports = router;
