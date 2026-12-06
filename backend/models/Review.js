const { makeModel } = require('./base');

module.exports = makeModel('Review', 'reviews', {
  name: { type: String, required: true, trim: true, maxlength: 80 },
  city: { type: String, default: '', maxlength: 80 },
  text: { type: String, required: true, trim: true, maxlength: 500 },
});
