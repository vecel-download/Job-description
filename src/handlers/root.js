'use strict';

const { HOLIDAY } = require('../data/holiday');

/** API landing resource: small service description used by health checks. */
module.exports = function rootHandler(req, res) {
  res.status(200).json({
    service: 'christmas-holiday-portal',
    status: 'ok',
    holiday: HOLIDAY.name,
    year: HOLIDAY.year
  });
};
