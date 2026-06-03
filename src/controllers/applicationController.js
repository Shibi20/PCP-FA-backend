import Application from '../models/Application.js';
import Student from '../models/Student.js';
import Drive from '../models/Drive.js';
import Company from '../models/Company.js';
import { createCrudController } from './crudFactory.js';
import mongoose from 'mongoose';
import { successResponse } from '../utils/response.js';

const baseController = createCrudController(Application, 'Application', ['studentRegisterNumber', 'companyName', 'role', 'status']);

export const applicationController = {
  ...baseController,
  
  create: async (req, res, next) => {
    try {
      const { student: studentId, drive: driveId } = req.body;

      // Resolve Student
      let student = null;
      if (studentId) {
        if (mongoose.Types.ObjectId.isValid(studentId)) {
          student = await Student.findById(studentId);
        }
      }
      if (!student && req.body.studentID) {
        student = await Student.findOne({ studentID: req.body.studentID });
      }
      if (!student && req.body.studentRegisterNumber) {
        student = await Student.findOne({ $or: [{ studentID: req.body.studentRegisterNumber }, { registerNumber: req.body.studentRegisterNumber }] });
      }

      if (!student) {
        const error = new Error('Student not found');
        error.statusCode = 404;
        throw error;
      }

      // Resolve Drive
      let drive = null;
      if (driveId) {
        if (mongoose.Types.ObjectId.isValid(driveId)) {
          drive = await Drive.findById(driveId).populate('company');
        }
      }
      if (!drive && req.body.driveId) {
        drive = await Drive.findOne({ driveId: req.body.driveId }).populate('company');
      }

      if (!drive) {
        const error = new Error('Drive not found');
        error.statusCode = 404;
        throw error;
      }

      // 1. Closed drives cannot accept applications
      if (drive.status === 'closed') {
        const error = new Error('Closed drives cannot accept applications');
        error.statusCode = 400;
        throw error;
      }

      // 2. Duplicate applications not allowed
      const duplicate = await Application.findOne({ student: student._id, drive: drive._id });
      if (duplicate) {
        const error = new Error('Duplicate applications not allowed');
        error.statusCode = 400;
        throw error;
      }

      // 3. Resolve Company and check CGPA & Department eligibility
      const company = drive.company || (await Company.findOne({ name: drive.companyName }));
      if (company) {
        const minCgpa = company.minimumCgpa || company.eligibilityCgpa || drive.eligibilityCgpa || 0;
        if (student.cgpa < minCgpa) {
          const error = new Error('Student CGPA does not satisfy the company minimum CGPA requirement');
          error.statusCode = 400;
          throw error;
        }

        const eligibleDepts = company.eligibleDepartments || [];
        if (eligibleDepts.length > 0) {
          const isEligible = eligibleDepts.some(
            (dept) => String(dept).toLowerCase() === String(student.department).toLowerCase()
          );
          if (!isEligible) {
            const error = new Error('Student department is not eligible for this company');
            error.statusCode = 400;
            throw error;
          }
        }
      }

      // Prepare payload
      const payload = {
        ...req.body,
        student: student._id,
        drive: drive._id,
        studentRegisterNumber: student.studentID || student.registerNumber,
        companyName: company ? company.name : drive.companyName,
        role: drive.role
      };

      if (!payload.applicationId) {
        payload.applicationId = `app-${student.studentID || student.registerNumber}-${drive.driveId || drive.sourceId}-${Date.now()}`;
      }
      if (!payload.sourceId) {
        payload.sourceId = payload.applicationId;
      }

      const item = await Application.create(payload);
      successResponse(res, 'Application created successfully', item, 201);
    } catch (error) {
      if (error.code === 11000) {
        error.statusCode = 409;
        error.message = 'Duplicate Application record';
      }
      next(error);
    }
  },

  update: async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        const error = new Error('Invalid Application id');
        error.statusCode = 400;
        throw error;
      }

      const existingApp = await Application.findById(id);
      if (!existingApp) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
      }

      // If updating student or drive, re-run validation rules
      const studentId = req.body.student || existingApp.student;
      const driveId = req.body.drive || existingApp.drive;

      if (req.body.student || req.body.drive) {
        const student = await Student.findById(studentId);
        const drive = await Drive.findById(driveId).populate('company');

        if (!student) {
          const error = new Error('Student not found');
          error.statusCode = 404;
          throw error;
        }
        if (!drive) {
          const error = new Error('Drive not found');
          error.statusCode = 404;
          throw error;
        }

        // Closed drives check
        if (drive.status === 'closed' && driveId.toString() !== existingApp.drive.toString()) {
          const error = new Error('Closed drives cannot accept applications');
          error.statusCode = 400;
          throw error;
        }

        // Duplicate check (only if student or drive changed)
        if (studentId.toString() !== existingApp.student.toString() || driveId.toString() !== existingApp.drive.toString()) {
          const duplicate = await Application.findOne({ student: student._id, drive: drive._id });
          if (duplicate) {
            const error = new Error('Duplicate applications not allowed');
            error.statusCode = 400;
            throw error;
          }
        }

        // CGPA & Department eligibility
        const company = drive.company || (await Company.findOne({ name: drive.companyName }));
        if (company) {
          const minCgpa = company.minimumCgpa || company.eligibilityCgpa || drive.eligibilityCgpa || 0;
          if (student.cgpa < minCgpa) {
            const error = new Error('Student CGPA does not satisfy the company minimum CGPA requirement');
            error.statusCode = 400;
            throw error;
          }

          const eligibleDepts = company.eligibleDepartments || [];
          if (eligibleDepts.length > 0) {
            const isEligible = eligibleDepts.some(
              (dept) => String(dept).toLowerCase() === String(student.department).toLowerCase()
            );
            if (!isEligible) {
              const error = new Error('Student department is not eligible for this company');
              error.statusCode = 400;
              throw error;
            }
          }
        }
      }

      const item = await Application.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
      successResponse(res, 'Application updated successfully', item);
    } catch (error) {
      next(error);
    }
  }
};
