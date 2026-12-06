// What we send out: id instead of _id, and no internal fields.
module.exports = function serialize(doc) {
  const row = doc.toObject ? doc.toObject() : doc;
  const { _id, __v, publicId, isSeed, updatedAt, ...rest } = row;
  return { id: String(_id), ...rest };
};
