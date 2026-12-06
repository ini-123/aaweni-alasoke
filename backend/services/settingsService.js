// Site-wide settings the owner edits: promo banner text and social links.
const { Settings } = require('../models');
const { parse } = require('../utils/validate');
const httpError = require('../utils/httpError');

async function getSettings() {
  const doc = await Settings.findOne({ key: 'site' }).lean();
  const { promoText = '', instagramUrl = '', tiktokUrl = '' } = doc || {};
  return { promoText, instagramUrl, tiktokUrl };
}

async function updateSettings(body) {
  const { out, errors } = parse('settings', body, true);
  if (errors.length) throw httpError(400, 'Invalid data.', errors);
  await Settings.findOneAndUpdate({ key: 'site' }, { $set: out }, { upsert: true, setDefaultsOnInsert: true });
  return getSettings();
}

module.exports = { getSettings, updateSettings };
