import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getPublicToken } from '../services/authService.js';
import { successResponse } from '../utils/response.js';

const allowedRoles = ['admin', 'placement_officer', 'student'];

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      const error = new Error('Email and password are required');
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findOne({ email: String(email).toLowerCase() });
    const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;

    if (!user || !isPasswordValid) {
      const error = new Error('Invalid login credentials');
      error.statusCode = 401;
      throw error;
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '1d' }
    );

    successResponse(res, 'Login successful', {
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'student' } = req.body;

    if (!name || !email || !password) {
      const error = new Error('Name, email and password are required');
      error.statusCode = 400;
      throw error;
    }

    if (!allowedRoles.includes(role)) {
      const error = new Error('Invalid role');
      error.statusCode = 400;
      throw error;
    }

    const existingUser = await User.findOne({ email: String(email).toLowerCase() });
    if (existingUser) {
      const error = new Error('Email already registered');
      error.statusCode = 409;
      throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role
    });

    successResponse(
      res,
      'User registered successfully',
      {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      201
    );
  } catch (error) {
    next(error);
  }
};

export const obtainToken = async (req, res, next) => {
  try {
    const token = await getPublicToken(req.body);
    successResponse(res, 'Token obtained successfully', { token });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-password');

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const rolePermissions = {
      admin: {
        canCreateDrives: true,
        canApproveApplications: true,
        canScheduleInterviews: true,
        canAccessAnalytics: true,
        canViewAllApplications: true,
        canApplyForDrives: false,
        canViewEligibleCompanies: true
      },
      placement_officer: {
        canCreateDrives: true,
        canApproveApplications: true,
        canScheduleInterviews: true,
        canAccessAnalytics: true,
        canViewAllApplications: true,
        canApplyForDrives: false,
        canViewEligibleCompanies: true
      },
      student: {
        canCreateDrives: false,
        canApproveApplications: false,
        canScheduleInterviews: false,
        canAccessAnalytics: false,
        canViewAllApplications: false,
        canViewOwnApplications: true,
        canApplyForDrives: true,
        canViewEligibleCompanies: true
      }
    };

    const permissions = rolePermissions[user.role] || rolePermissions.student;

    successResponse(res, 'Current user retrieved successfully', {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      permissions
    });
  } catch (error) {
    next(error);
  }
};
