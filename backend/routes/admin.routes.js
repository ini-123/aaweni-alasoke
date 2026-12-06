// What only the owner can do. Every route here needs a valid login token.   (mounted at /api/admin)
const express = require('express');
const { MODELS } = require('../models');
const contentService = require('../services/contentService');
const settingsService = require('../services/settingsService');
const requireAdmin = require('../middleware/auth');
const upload = require('../middleware/upload');
const wrap = require('../utils/asyncHandler');

const router = express.Router();

// ----- site settings -----
router.get('/settings', requireAdmin, wrap(async (req, res) => res.json(await settingsService.getSettings())));
router.put(
  '/settings',
  requireAdmin,
  wrap(async (req, res) => res.json(await settingsService.updateSettings(req.body))),
);

// ----- products, gallery, reviews (same routes for each) -----
for (const name of Object.keys(MODELS)) {
  const base = `/${name}`;
  // only products and gallery carry a photo
  const photo = contentService.hasImage(name) ? [upload.single('image')] : [];

  router.get(base, requireAdmin, wrap(async (req, res) => res.json(await contentService.listAll(name))));

  // save a new order: body { ids: [first, second, ...] }   (must come before /:id)
  router.put(
    `${base}/reorder`,
    requireAdmin,
    wrap(async (req, res) => {
      await contentService.reorder(name, req.body && req.body.ids);
      res.json({ ok: true });
    }),
  );

  router.post(
    base,
    requireAdmin,
    ...photo,
    wrap(async (req, res) => res.status(201).json(await contentService.create(name, req.body, req.file))),
  );

  router.put(
    `${base}/:id`,
    requireAdmin,
    ...photo,
    wrap(async (req, res) =>
      res.json(await contentService.update(name, req.params.id, req.body, req.file)),
    ),
  );

  router.delete(
    `${base}/:id`,
    requireAdmin,
    wrap(async (req, res) => {
      await contentService.remove(name, req.params.id);
      res.status(204).end();
    }),
  );
}

module.exports = router;
