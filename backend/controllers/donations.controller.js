const donationsService = require("../services/donations.service");
const { sendSuccess } = require("../utils/response");

const listDonations = async (req, res, next) => {
  try {
    // Admin sees all; regular users see only their own donations
    const filters = { ...req.query };
    if (req.user && req.user.role !== "admin") {
      filters.user_id = req.user.id;
    }
    const data = await donationsService.listDonations(filters);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const createDonation = async (req, res, next) => {
  try {
    const data = await donationsService.createDonation(
      req.body,
      req.user,
      req.file,
    );
    return sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
};

const approveDonation = async (req, res, next) => {
  try {
    const data = await donationsService.approveDonation(req.params.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const rejectDonation = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const data = await donationsService.rejectDonation(req.params.id, reason);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

module.exports = { listDonations, createDonation, approveDonation, rejectDonation };
