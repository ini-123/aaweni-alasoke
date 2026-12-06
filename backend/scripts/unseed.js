// Removes ONLY the sample items added by `npm run seed`.
const config = require('../config/env');
const { connectDb, closeDb } = require('../config/db');
const { MODELS } = require('../models');

(async () => {
  if (!config.mongoUri) throw new Error('Missing MONGODB_URI in .env');
  await connectDb();
  for (const [name, Model] of Object.entries(MODELS)) {
    const { deletedCount } = await Model.deleteMany({ isSeed: true });
    console.log(`${name}: removed ${deletedCount} sample items`);
  }
  await closeDb();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
