'use strict';

const { HOLIDAY } = require('../data/holiday');

/**
 * GET /api/info
 * Returns the holiday content used by the public holiday page.
 */
module.exports = function infoHandler(req, res) {
  res.status(200).json({
    holiday: HOLIDAY,
    generatedAt: new Date().toISOString()
  });
};
