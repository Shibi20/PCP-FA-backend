import mongoose from 'mongoose';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';

export const getHealth = async (req, res, next) => {
  try {
    const [students, companies, drives, applications, interviews] = await Promise.all([
      Student.countDocuments(),
      Company.countDocuments(),
      Drive.countDocuments(),
      Application.countDocuments(),
      Interview.countDocuments()
    ]);
    const documentCount = students + companies + drives + applications + interviews;
    res.status(200).json({
      success: true,
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      documentCount,
      collections: {
        students,
        companies,
        drives,
        applications,
        interviews,
        rounds: interviews
      }
    });
  } catch (error) {
    next(error);
  }
};
