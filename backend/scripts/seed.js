// Adds the sample products / gallery / reviews for testing. Only fills EMPTY collections.
//   npm run seed      add samples
//   npm run unseed    remove them again (your own items are never touched)
const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const { connectDb, closeDb } = require('../config/db');
const { MODELS } = require('../models');

(async () => {
  if (!config.mongoUri) throw new Error('Missing MONGODB_URI in .env');
  await connectDb();
  for (const [name, Model] of Object.entries(MODELS)) {
    if ((await Model.countDocuments()) > 0) {
      console.log(`${name}: already has items, skipped`);
      continue;
    }
    const items = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seed', `${name}.json`), 'utf8'));
    await Model.insertMany(items.map((item) => ({ ...item, isSeed: true })));
    console.log(`${name}: added ${items.length} sample items`);
  }
  await closeDb();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
