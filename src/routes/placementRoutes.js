import express from 'express';
import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { createCrudController } from '../controllers/crudFactory.js';
import { getPlacementStats } from '../controllers/placementStatsController.js';
import { applicationController } from '../controllers/applicationController.js';
import * as interviewController from '../controllers/interviewController.js';
import * as analyticsController from '../controllers/analyticsController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import resourceRoutes from './resourceRoutes.js';

const router = express.Router();

router.use(authenticate);
router.get('/analytics', getPlacementStats);
router.get('/analytics/placements', analyticsController.getPlacementAnalytics);
router.get('/analytics/departments', analyticsController.getDepartmentAnalytics);
router.get('/analytics/companies', analyticsController.getCompanyAnalytics);
router.use('/students', resourceRoutes(createCrudController(Student, 'Student', ['name', 'email', 'department', 'registerNumber'])));
router.use('/companies', resourceRoutes(createCrudController(Company, 'Company', ['name', 'industry', 'location'])));
router.use('/drives', resourceRoutes(createCrudController(Drive, 'Placement drive', ['title', 'companyName', 'role', 'location'])));
router.use('/applications', resourceRoutes(applicationController));
router.use('/rounds', resourceRoutes(createCrudController(Interview, 'Interview round', ['studentRegisterNumber', 'companyName', 'roundName', 'roundType'])));
router.post('/interviews', authorize('admin', 'placement_officer'), interviewController.scheduleInterview);
router.patch('/interviews/:id', authorize('admin', 'placement_officer'), interviewController.updateInterviewResult);

export default router;
