// errorHandler answers with err.statusCode
const httpError = (statusCode, message) => Object.assign(new Error(message), { statusCode });

module.exports = httpError;
