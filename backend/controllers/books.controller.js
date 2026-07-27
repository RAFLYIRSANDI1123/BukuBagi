const booksService = require("../services/books.service");
const { sendSuccess } = require("../utils/response");

const listBooks = async (req, res, next) => {
  try {
    const data = await booksService.listBooks(req.query);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const getBook = async (req, res, next) => {
  try {
    const data = await booksService.getBookById(req.params.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const createBook = async (req, res, next) => {
  try {
    // req.body contains text fields; req.file contains the uploaded image (if any)
    const data = await booksService.createBook(req.body, req.file || null);
    return sendSuccess(res, data, 201);
  } catch (error) {
    next(error);
  }
};

const updateBook = async (req, res, next) => {
  try {
    const data = await booksService.updateBook(
      req.params.id,
      req.body,
      req.file || null,
    );
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

const deleteBook = async (req, res, next) => {
  try {
    const data = await booksService.deleteBook(req.params.id);
    return sendSuccess(res, data);
  } catch (error) {
    next(error);
  }
};

module.exports = { listBooks, getBook, createBook, updateBook, deleteBook };
