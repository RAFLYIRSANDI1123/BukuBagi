const authService = require("../services/auth.service");
const { sendSuccess, sendError } = require("../utils/response");

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    return sendSuccess(res, result, 201);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    return sendSuccess(res, result, 200);
  } catch (error) {
    next(error);
  }
};

const me = async (req, res, next) => {
  try {
    return sendSuccess(res, req.user);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, me };
