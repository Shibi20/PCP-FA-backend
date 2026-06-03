import Interview from '../models/Interview.js';
import Application from '../models/Application.js';
import { errorResponse, successResponse } from '../utils/response.js';

// Helper to generate simple unique IDs (could be replaced with a proper UUID library)
const generateId = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

/**
 * Schedule a new interview for an application.
 * Only admin and placement_officer roles are allowed (handled by authorize middleware).
 */
export const scheduleInterview = async (req, res, next) => {
  try {
    const { applicationId, scheduledAt, round, interviewer } = req.body;

    if (!applicationId || !scheduledAt) {
      return errorResponse(res, 'applicationId and scheduledAt are required', 400);
    }

    // Verify application exists
    const application = await Application.findById(applicationId);
    if (!application) {
      return errorResponse(res, 'Application not found', 404);
    }

    // Workflow rules
    const status = application.status?.toLowerCase();
    if (status === 'rejected') {
      return errorResponse(res, 'Cannot schedule interview for a rejected application', 400);
    }
    if (status === 'selected') {
      return errorResponse(res, 'Cannot reschedule interview for a selected application', 400);
    }

    // Validate date
    const interviewDate = new Date(scheduledAt);
    if (isNaN(interviewDate.getTime())) {
      return errorResponse(res, 'Invalid interview date', 400);
    }
    if (interviewDate < new Date()) {
      return errorResponse(res, 'Interview date cannot be in the past', 400);
    }

    const interview = await Interview.create({
      interviewId: generateId('int'),
      application: application._id,
      studentRegisterNumber: application.studentRegisterNumber,
      companyName: application.companyName,
      round: round || 'Round 1',
      interviewer: interviewer || '',
      scheduledAt: interviewDate,
      result: 'pending',
      sourceId: generateId('src'),
    });

    return successResponse(res, 'Interview scheduled successfully', { interview }, 201);
  } catch (err) {
    next(err);
  }
};

/**
 * Update interview result.
 * Allowed results: pending, pass, fail.
 */
export const updateInterviewResult = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { result } = req.body;

    const allowed = ['pending', 'pass', 'fail'];
    if (!allowed.includes(result)) {
      return errorResponse(res, `Result must be one of ${allowed.join(', ')}`, 400);
    }

    const interview = await Interview.findById(id);
    if (!interview) {
      return errorResponse(res, 'Interview not found', 404);
    }

    interview.result = result;
    await interview.save();

    return successResponse(res, 'Interview result updated', { interview });
  } catch (err) {
    next(err);
  }
};
