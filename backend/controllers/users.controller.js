const usersService = require("../services/users.service");
const { sendSuccess } = require("../utils/response");

const listUsers = async (req, res, next) => {
  try {
    const data = await usersService.listUsers(req.query);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const data = await usersService.updateUser(req.params.id, req.body);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const data = await usersService.deleteUser(req.params.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

module.exports = { listUsers, updateUser, deleteUser };
