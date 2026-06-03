import mongoose from 'mongoose';
import { successResponse } from '../utils/response.js';

const parseQuery = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const { page: _page, limit: _limit, q, ...filters } = query;
  Object.keys(filters).forEach((key) => {
    if (!filters[key]) delete filters[key];
  });
  return { page, limit, skip, filters, q };
};

export const createCrudController = (Model, name, searchFields = []) => ({
  list: async (req, res, next) => {
    try {
      const { page, limit, skip, filters, q } = parseQuery(req.query);
      const query = { ...filters };
      if (q) {
        const regex = new RegExp(String(q).trim(), 'i');
        query.$or = searchFields.map((field) => ({ [field]: regex }));
      }
      const [items, total] = await Promise.all([
        Model.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Model.countDocuments(query)
      ]);
      successResponse(res, `${name} fetched successfully`, {
        items,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) }
      });
    } catch (error) {
      next(error);
    }
  },
  getById: async (req, res, next) => {
    try {
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        const error = new Error(`Invalid ${name} id`);
        error.statusCode = 400;
        throw error;
      }
      const item = await Model.findById(req.params.id);
      if (!item) {
        const error = new Error(`${name} not found`);
        error.statusCode = 404;
        throw error;
      }
      successResponse(res, `${name} fetched successfully`, item);
    } catch (error) {
      next(error);
    }
  },
  create: async (req, res, next) => {
    try {
      const item = await Model.create(req.body);
      successResponse(res, `${name} created successfully`, item, 201);
    } catch (error) {
      if (error.code === 11000) {
        error.statusCode = 409;
        error.message = `Duplicate ${name} record`;
      }
      next(error);
    }
  },
  update: async (req, res, next) => {
    try {
      const item = await Model.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!item) {
        const error = new Error(`${name} not found`);
        error.statusCode = 404;
        throw error;
      }
      successResponse(res, `${name} updated successfully`, item);
    } catch (error) {
      next(error);
    }
  },
  remove: async (req, res, next) => {
    try {
      const item = await Model.findByIdAndDelete(req.params.id);
      if (!item) {
        const error = new Error(`${name} not found`);
        error.statusCode = 404;
        throw error;
      }
      successResponse(res, `${name} deleted successfully`, item);
    } catch (error) {
      next(error);
    }
  }
});
