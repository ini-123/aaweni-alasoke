// Security headers, CORS and rate limits.
const helmet = require('helmet');
const cors = require('cors');
const rateLimitLib = require('express-rate-limit');
const config = require('../config/env');

const rateLimit = rateLimitLib.rateLimit || rateLimitLib.default || rateLimitLib;

// Which websites' images/scripts the browser may load. Add a source here if you add one.
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: [
        "'self'",
        'data:',
        'https://res.cloudinary.com',
        'https://images.unsplash.com',
        'https://i.pravatar.cc',
      ],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'self'"],
      upgradeInsecureRequests: config.isProd ? [] : null, // would break http://localhost
    },
  },
});

// CORS is only needed if the website is hosted at a different address than this server
const corsMiddleware = config.corsOrigins.length
  ? cors({ origin: config.corsOrigins })
  : config.isProd
    ? null
    : cors();

const limiterOptions = { standardHeaders: 'draft-7', legacyHeaders: false };

const apiLimiter = rateLimit({
  ...limiterOptions,
  windowMs: 15 * 60 * 1000,
  limit: 600,
  message: { error: 'Too many requests. Please slow down.' },
});

const loginLimiter = rateLimit({
  ...limiterOptions,
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true, // only failed logins count
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
});

module.exports = { helmetMiddleware, corsMiddleware, apiLimiter, loginLimiter };
