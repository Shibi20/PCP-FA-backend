import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { successResponse } from '../utils/response.js';

const group = (Model, field) =>
  Model.aggregate([
    { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    { $project: { _id: 0, key: '$_id', count: 1 } }
  ]);

const toObject = (rows) => rows.reduce((acc, row) => ({ ...acc, [row.key || 'unknown']: row.count }), {});

export const getPlacementStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalCompanies,
      totalDrives,
      totalApplications,
      totalRounds,
      selectedApplications,
      departmentRows,
      driveStatusRows,
      applicationStatusRows,
      roundResultRows,
      topCompanies
    ] = await Promise.all([
      Student.countDocuments(),
      Company.countDocuments(),
      Drive.countDocuments(),
      Application.countDocuments(),
      Interview.countDocuments(),
      Application.countDocuments({ status: { $in: ['selected', 'placed', 'hired'] } }),
      group(Student, 'department'),
      group(Drive, 'status'),
      group(Application, 'status'),
      group(Interview, 'result'),
      Application.aggregate([
        { $group: { _id: '$companyName', applications: { $sum: 1 } } },
        { $sort: { applications: -1 } },
        { $limit: 5 },
        { $project: { _id: 0, companyName: '$_id', applications: 1 } }
      ])
    ]);

    successResponse(res, 'Placement analytics fetched successfully', {
      totalStudents,
      totalCompanies,
      totalDrives,
      totalApplications,
      totalRounds,
      selectedApplications,
      selectionRate: totalApplications ? Number(((selectedApplications / totalApplications) * 100).toFixed(2)) : 0,
      departmentWise: toObject(departmentRows),
      driveStatusWise: toObject(driveStatusRows),
      applicationStatusWise: toObject(applicationStatusRows),
      roundResultWise: toObject(roundResultRows),
      topCompanies
    });
  } catch (error) {
    next(error);
  }
};
