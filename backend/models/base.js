// Shared by every collection: show/hide, position, and a flag for sample data.
const { Schema, model } = require('mongoose');

const common = {
  visible: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
  isSeed: { type: Boolean, default: false }, // true = sample data, removable with `npm run unseed`
};

function makeModel(name, collection, fields) {
  const schema = new Schema({ ...fields, ...common }, { timestamps: true, collection });
  schema.index({ visible: 1, order: 1 });
  return model(name, schema);
}

module.exports = { makeModel };
