// Builds the Express app: middleware, routes, the website files, error handling.
const path = require('path');
const express = require('express');
const compression = require('compression');
const config = require('./config/env');
const { helmetMiddleware, corsMiddleware, apiLimiter } = require('./middleware/security');
const { noStore } = require('./middleware/cache');
const { notFoundApi, errorHandler } = require('./middleware/errorHandler');
const publicRoutes = require('./routes/public.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');

function createApp() {
  const app = express();

  // behind a host's proxy (Render etc.) set TRUST_PROXY=1 so rate limits see the real visitor IP
  app.set('trust proxy', config.trustProxy);

  app.use(helmetMiddleware);
  app.use(compression());
  if (corsMiddleware) app.use(corsMiddleware);
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', apiLimiter);

  // API
  app.use('/api', publicRoutes);
  app.use('/api/admin', noStore); // admin responses are never cached
  app.use('/api/admin', authRoutes);
  app.use('/api/admin', adminRoutes);

  // the website itself (admin pages are kept out of search engines)
  app.use('/admin', (req, res, next) => {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    next();
  });
  app.use(express.static(path.join(__dirname, '..', 'frontend')));

  app.use('/api', notFoundApi);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
