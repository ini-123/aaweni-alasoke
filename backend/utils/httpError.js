// An error that carries an HTTP status (and optionally a list of field problems).
module.exports = function httpError(status, message, errors) {
  const err = new Error(message);
  err.status = status;
  if (errors) err.errors = errors;
  return err;
};
