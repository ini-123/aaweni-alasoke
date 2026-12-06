const { makeModel } = require('./base');

module.exports = makeModel('GalleryImage', 'gallery', {
  caption: { type: String, default: '', maxlength: 120 },
  image: { type: String, required: true },
  thumb: { type: String, required: true },
  publicId: String,
});
