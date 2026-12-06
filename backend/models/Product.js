const { makeModel } = require('./base');

module.exports = makeModel('Product', 'products', {
  name: { type: String, required: true, trim: true, maxlength: 80 },
  price: { type: String, required: true, trim: true, maxlength: 60 },
  description: { type: String, default: '', maxlength: 300 },
  badge: { type: String, enum: ['', 'sale', 'featured'], default: '' },
  image: { type: String, required: true }, // large copy (Cloudinary link)
  thumb: { type: String, required: true }, // small copy
  publicId: String, // Cloudinary id, used for deleting. Never sent to visitors.
});
