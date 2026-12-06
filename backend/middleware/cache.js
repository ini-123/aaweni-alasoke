// Visitors' pages may be cached for 30 seconds; admin responses never.
const publicCache = (req, res, next) => {
  res.set('Cache-Control', 'public, max-age=30');
  next();
};
const noStore = (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};
module.exports = { publicCache, noStore };
