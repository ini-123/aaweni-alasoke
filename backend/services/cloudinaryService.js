// Cloudinary: stores the photos and makes the small/large versions for us.
// The API secret only ever lives in .env on the server.
const { v2: cloudinary } = require('cloudinary');
const config = require('../config/env');

const enabled = config.cloudinary.enabled;

if (enabled) {
  cloudinary.config({
    cloud_name: config.cloudinary.cloudName,
    api_key: config.cloudinary.apiKey,
    api_secret: config.cloudinary.apiSecret,
    secure: true,
  });
}

// A resized copy of the stored photo, made on demand by Cloudinary.
// width = longest side allowed; q_auto + f_auto pick the smallest good quality/format.
const urlFor = (publicId, width) =>
  cloudinary.url(publicId, {
    secure: true,
    transformation: [{ width, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }],
  });

function uploadImage(buffer, folder, thumbWidth) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `aweni-alasoke/${folder}`,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      },
      (err, result) => {
        if (err) return reject(new Error(`Image upload failed: ${err.message}`));
        resolve({
          publicId: result.public_id,
          image: urlFor(result.public_id, 1400),
          thumb: urlFor(result.public_id, thumbWidth),
        });
      },
    );
    stream.end(buffer);
  });
}

// best effort: a failed delete should never break the request
async function deleteImage(publicId) {
  if (!enabled || !publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Cloudinary delete failed:', err.message);
  }
}

module.exports = { enabled, uploadImage, deleteImage };
