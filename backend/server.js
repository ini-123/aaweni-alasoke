// Start here:  npm run dev
const config = require('./config/env');
const { connectDb, closeDb } = require('./config/db');
const { createApp } = require('./app');

config.validateConfig();

async function main() {
  try {
    await connectDb();
  } catch (err) {
    console.error('Could not connect to MongoDB:', err.message);
    console.error(
      'Check: the URI in .env, the password (special characters must be URL-encoded), ' +
        'and that your IP is allowed in Atlas > Network Access.',
    );
    process.exit(1);
  }
  console.log('MongoDB connected');

  const server = createApp().listen(config.port, () =>
    console.log(`Running on http://localhost:${config.port}`),
  );

  // finish current requests, close the database, then exit
  const stop = () => {
    server.close(() => closeDb().then(() => process.exit(0)));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

main();
