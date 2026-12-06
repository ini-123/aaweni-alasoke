// MongoDB connection (Atlas).
const dns = require('dns');
const mongoose = require('mongoose');
const config = require('./env');

async function connectDb() {
  // Atlas addresses (mongodb+srv://) need a DNS lookup that some networks refuse.
  // DNS_SERVERS in .env makes Node ask Google/Cloudflare instead.
  if (config.dnsServers.length) dns.setServers(config.dnsServers);
  await mongoose.connect(config.mongoUri, { serverSelectionTimeoutMS: 10000 });
}
const closeDb = () => mongoose.connection.close();
const isDbConnected = () => mongoose.connection.readyState === 1;

module.exports = { connectDb, closeDb, isDbConnected };
