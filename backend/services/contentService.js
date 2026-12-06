// Products, gallery and reviews: everything that reads or changes them lives here.
const { MODELS } = require('../models');
const cloud = require('./cloudinaryService');
const { parse } = require('../utils/validate');
const serialize = require('../utils/serialize');
const httpError = require('../utils/httpError');
const { isValidId } = require('../utils/ids');

const HAS_IMAGE = { products: true, gallery: true, reviews: false };
const THUMB_WIDTH = { products: 600, gallery: 450 };
const SORT = { order: 1, createdAt: 1 };

const hasImage = (name) => HAS_IMAGE[name];

const findRaw = (name, id) =>
  isValidId(id) ? MODELS[name].findById(id).lean() : Promise.resolve(null);

function requireCloud() {
  if (!cloud.enabled) throw httpError(503, 'Image storage is not set up yet.');
}

// visitors: visible items only
async function listPublic(name) {
  const rows = await MODELS[name].find({ visible: true }).sort(SORT).lean();
  return rows.map(serialize);
}

// admin: everything, including hidden
async function listAll(name) {
  const rows = await MODELS[name].find().sort(SORT).lean();
  return rows.map(serialize);
}

async function create(name, body, file) {
  const { out, errors } = parse(name, body);
  if (HAS_IMAGE[name] && !file) errors.push('image is required');
  if (errors.length) throw httpError(400, 'Invalid data.', errors);

  let img = {};
  if (HAS_IMAGE[name]) {
    requireCloud();
    img = await cloud.uploadImage(file.buffer, name, THUMB_WIDTH[name]);
  }
  try {
    return serialize(await MODELS[name].create({ ...out, ...img }));
  } catch (err) {
    await cloud.deleteImage(img.publicId); // don't leave an orphan photo behind
    throw err;
  }
}

async function update(name, id, body, file) {
  const existing = await findRaw(name, id);
  if (!existing) throw httpError(404, 'Not found.');
  const { out, errors } = parse(name, body, true);
  if (errors.length) throw httpError(400, 'Invalid data.', errors);

  let img = {};
  if (HAS_IMAGE[name] && file) {
    requireCloud();
    img = await cloud.uploadImage(file.buffer, name, THUMB_WIDTH[name]);
  }
  const row = await MODELS[name]
    .findByIdAndUpdate(existing._id, { $set: { ...out, ...img } }, { new: true, runValidators: true })
    .lean();
  if (!row) {
    await cloud.deleteImage(img.publicId);
    throw httpError(404, 'Not found.');
  }
  if (img.publicId) await cloud.deleteImage(existing.publicId); // old photo no longer used
  return serialize(row);
}

async function remove(name, id) {
  const existing = await findRaw(name, id);
  if (!existing) throw httpError(404, 'Not found.');
  await MODELS[name].findByIdAndDelete(existing._id);
  await cloud.deleteImage(existing.publicId);
}

// ids = the items in the order they should appear
async function reorder(name, ids) {
  const valid =
    Array.isArray(ids) &&
    ids.length <= 500 &&
    ids.every(isValidId) &&
    new Set(ids).size === ids.length;
  if (!valid) throw httpError(400, 'ids must be a list of unique item ids.');
  if (!ids.length) return;
  await MODELS[name].bulkWrite(
    ids.map((id, i) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: i + 1 } } } })),
  );
}

module.exports = { hasImage, listPublic, listAll, create, update, remove, reorder };
