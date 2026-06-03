import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { successResponse } from '../utils/response.js';

// Helper to convert aggregation rows to key-value object
const rowsToMap = (rows, keyName = 'key') =>
  rows.reduce((acc, row) => ({ ...acc, [row[keyName] || 'unknown']: row.count }), {});

/**
 * GET /analytics/placements
 * Returns overall placement statistics.
 */
export const getPlacementAnalytics = async (req, res, next) => {
  try {
    const [totalApplications, shortlisted, selected, rejected] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({ status: { $in: ['shortlisted'] } }),
      Application.countDocuments({ status: { $in: ['selected', 'placed', 'hired'] } }),
      Application.countDocuments({ status: { $in: ['rejected'] } }),
    ]);

    successResponse(res, 'Placement analytics fetched', {
      totalApplications,
      shortlisted,
      selected,
      rejected,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /analytics/departments
 * Returns department‑wise selected student counts and placement percentage.
 */
export const getDepartmentAnalytics = async (req, res, next) => {
  try {
    // Total students per department
    const totalDeptRows = await Student.aggregate([
      { $group: { _id: '$department', total: { $sum: 1 } } },
    ]);
    const totalDeptMap = rowsToMap(totalDeptRows, '_id');

    // Selected students per department (via applications linked to students)
    const selectedDeptRows = await Application.aggregate([
      { $match: { status: { $in: ['selected', 'placed', 'hired'] } } },
      {
        $lookup: {
          from: 'students',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo',
        },
      },
      { $unwind: '$studentInfo' },
      { $group: { _id: '$studentInfo.department', selected: { $sum: 1 } } },
    ]);
    const selectedDeptMap = rowsToMap(selectedDeptRows, '_id');

    // Build response with percentage per department
    const departmentStats = Object.keys(totalDeptMap).map((dept) => {
      const total = totalDeptMap[dept] || 0;
      const selected = selectedDeptMap[dept] || 0;
      const placementRate = total ? Number(((selected / total) * 100).toFixed(2)) : 0;
      return { department: dept, totalStudents: total, selectedStudents: selected, placementRate };
    });

    successResponse(res, 'Department analytics fetched', { departmentStats });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /analytics/companies
 * Returns company‑wise selected student count, highest package offered, and drive participation count.
 */
export const getCompanyAnalytics = async (req, res, next) => {
  try {
    // Selected students per company (applications)
    const selectedCompanyRows = await Application.aggregate([
      { $match: { status: { $in: ['selected', 'placed', 'hired'] } } },
      { $group: { _id: '$companyName', selectedStudents: { $sum: 1 } } },
    ]);
    const selectedMap = rowsToMap(selectedCompanyRows, '_id');

    // Highest package per company
    const packageRows = await Company.aggregate([
      { $group: { _id: '$name', highestPackage: { $max: '$package' } } },
    ]);
    const packageMap = rowsToMap(packageRows, '_id');

    // Drive participation count per company (drives linked to company)
    const driveRows = await Drive.aggregate([
      { $lookup: { from: 'companies', localField: 'company', foreignField: '_id', as: 'comp' } },
      { $unwind: '$comp' },
      { $group: { _id: '$comp.name', drives: { $sum: 1 } } },
    ]);
    const driveMap = rowsToMap(driveRows, '_id');

    // Combine data
    const companyStats = Object.keys({ ...selectedMap, ...packageMap, ...driveMap }).map((name) => ({
      company: name,
      selectedStudents: selectedMap[name] || 0,
      highestPackage: packageMap[name] || 0,
      driveCount: driveMap[name] || 0,
    }));

    successResponse(res, 'Company analytics fetched', { companyStats });
  } catch (err) {
    next(err);
  }
};
