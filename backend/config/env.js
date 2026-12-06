// Reads .env once and exposes it as a tidy object. Nothing else touches process.env.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const env = process.env;

const config = {
  isProd: env.NODE_ENV === 'production',
  port: env.PORT || 3000,
  mongoUri: env.MONGODB_URI || env.MONGO_URI,
  adminUsername: env.ADMIN_USERNAME,
  adminPassword: env.ADMIN_PASSWORD,
  adminPasswordHash: env.ADMIN_PASSWORD_HASH,
  jwtSecret: env.JWT_SECRET,
  corsOrigins: (env.CORS_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean),
  trustProxy: Number(env.TRUST_PROXY) || 0,
  // optional: DNS servers Node should use (fixes "querySrv ECONNREFUSED" on some networks)
  dnsServers: (env.DNS_SERVERS || '').split(',').map((s) => s.trim()).filter(Boolean),
  cloudinary: {
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
    enabled: Boolean(env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET),
  },
};

// Called once at startup: stop early with a clear message if .env is missing or weak
function validateConfig() {
  const fail = (message) => {
    console.error(message);
    process.exit(1);
  };
  if (!config.mongoUri) fail('Missing MONGODB_URI in .env (your MongoDB Atlas connection string).');
  if (!config.adminUsername) fail('Missing ADMIN_USERNAME in .env.');
  if (!config.adminPassword && !config.adminPasswordHash) {
    fail('Set ADMIN_PASSWORD_HASH (run "npm run hash") or ADMIN_PASSWORD in .env.');
  }
  if (config.adminPasswordHash && !config.adminPasswordHash.startsWith('$2')) {
    fail('ADMIN_PASSWORD_HASH does not look right. Create it again with "npm run hash".');
  }
  if (!config.jwtSecret || config.jwtSecret.length < 32) {
    fail('JWT_SECRET is missing or too short. Run "npm run secret" and paste the result into .env.');
  }
  if (config.jwtSecret === config.adminPassword) {
    fail('JWT_SECRET must not be the same as the admin password.');
  }
  if (config.isProd && !config.adminPasswordHash) {
    console.warn('Tip: use ADMIN_PASSWORD_HASH instead of a plain ADMIN_PASSWORD in production.');
  }
  if (!config.cloudinary.enabled) {
    console.warn('Cloudinary keys not set: image upload is switched off (everything else works).');
  }
}

module.exports = config;
module.exports.validateConfig = validateConfig;
