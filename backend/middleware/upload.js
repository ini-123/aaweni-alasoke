// Accepts one photo per request (kept in memory, then sent on to Cloudinary).
const multer = require('multer');
const httpError = require('../utils/httpError');

module.exports = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
    cb(ok ? null : httpError(400, 'Only JPG, PNG or WEBP images are allowed.'), ok);
  },
});
