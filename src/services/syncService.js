import Application from '../models/Application.js';
import Company from '../models/Company.js';
import Interview from '../models/Interview.js';
import Drive from '../models/Drive.js';
import Student from '../models/Student.js';
import { fetchPrivateDataset } from './datasetService.js';
import { getPublicToken } from './authService.js';
import { normalizePlacementRecord } from '../utils/placementNormalizer.js';
import { sanitizeRecord } from '../utils/sanitizer.js';
import {
  validateApplicationRecord,
  validateCompanyRecord,
  validateDriveRecord,
  validateInterviewRoundRecord,
  validateStudentRecord
} from '../utils/placementValidator.js';

const insertIfNew = async (Model, payload, validator, link = async (value) => value) => {
  const validation = validator(payload);
  if (!validation.valid) {
    return { inserted: 0, duplicate: 0, rejected: 1 };
  }

  const exists = await Model.exists({ sourceId: payload.sourceId });
  if (exists) {
    return { inserted: 0, duplicate: 1, rejected: 0 };
  }

  await Model.create(await link(payload));
  return { inserted: 1, duplicate: 0, rejected: 0 };
};

export const syncDataset = async () => {
  const token = await getPublicToken();
  const records = await fetchPrivateDataset(token);
  let inserted = 0;
  let duplicates = 0;
  let rejected = 0;

  for (const record of records) {
    const sanitized = sanitizeRecord(record);
    const normalized = normalizePlacementRecord(sanitized);
    const results = [];

    results.push(await insertIfNew(Student, normalized.student, validateStudentRecord));
    results.push(await insertIfNew(Company, normalized.company, validateCompanyRecord));
    results.push(
      await insertIfNew(Drive, normalized.drive, validateDriveRecord, async (drive) => {
        const company = await Company.findOne({ sourceId: normalized.company.sourceId });
        return { ...drive, company: company?._id };
      })
    );
    results.push(
      await insertIfNew(Application, normalized.application, validateApplicationRecord, async (application) => {
        const [student, drive] = await Promise.all([
          Student.findOne({ sourceId: normalized.student.sourceId }),
          Drive.findOne({ sourceId: normalized.drive.sourceId })
        ]);
        return { ...application, student: student?._id, drive: drive?._id };
      })
    );

    if (normalized.interviewRound) {
      results.push(
        await insertIfNew(Interview, normalized.interviewRound, validateInterviewRoundRecord, async (round) => {
          const application = await Application.findOne({ sourceId: normalized.application.sourceId });
          return { ...round, application: application?._id };
        })
      );
    }

    inserted += results.reduce((sum, item) => sum + item.inserted, 0);
    duplicates += results.reduce((sum, item) => sum + item.duplicate, 0);
    rejected += results.reduce((sum, item) => sum + item.rejected, 0);
  }

  return {
    success: true,
    totalFetched: records.length,
    inserted,
    duplicates,
    rejected
  };
};
