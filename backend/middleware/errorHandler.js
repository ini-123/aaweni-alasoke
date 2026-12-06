// Last stop for anything that goes wrong. Visitors never see technical details.
const notFoundApi = (req, res) => res.status(404).json({ error: 'Not found.' });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'Image is too big (max 8 MB).' });
  }
  if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
  if (err.status && err.status < 500) {
    return res.status(err.status).json(err.errors ? { errors: err.errors } : { error: err.message });
  }
  console.error(err);
  res.status(500).json({ error: 'Something went wrong.' });
};

module.exports = { notFoundApi, errorHandler };
