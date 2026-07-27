const dashboardService = require("../services/dashboard.service");
const { sendSuccess } = require("../utils/response");

const getStats = async (req, res, next) => {
  try {
    const data = await dashboardService.getStats();
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

// Public endpoint — no auth, only safe counts for homepage
const getPublicStats = async (req, res, next) => {
  try {
    const data = await dashboardService.getPublicStats();
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

module.exports = { getStats, getPublicStats };
