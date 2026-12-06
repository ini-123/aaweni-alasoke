// One single document holding the site-wide settings the owner can edit.
const { Schema, model } = require('mongoose');

module.exports = model(
  'Settings',
  new Schema(
    {
      key: { type: String, default: 'site', unique: true },
      promoText: { type: String, default: '', maxlength: 150 },
      instagramUrl: { type: String, default: '', maxlength: 200 },
      tiktokUrl: { type: String, default: '', maxlength: 200 },
    },
    { collection: 'settings' },
  ),
);
