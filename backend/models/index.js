const Product = require('./Product');
const GalleryImage = require('./GalleryImage');
const Review = require('./Review');
const Settings = require('./Settings');

// URL name -> model. The routes, services and scripts all loop over this.
const MODELS = { products: Product, gallery: GalleryImage, reviews: Review };

module.exports = { Product, GalleryImage, Review, Settings, MODELS };
