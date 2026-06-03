import { describe, expect, it } from 'vitest';
import {
  validateApplicationRecord,
  validateCompanyRecord,
  validateDriveRecord,
  validateInterviewRoundRecord,
  validateStudentRecord
} from '../utils/placementValidator.js';

describe('placement validators', () => {
  it('accepts valid records', () => {
    expect(validateStudentRecord({ registerNumber: '1', name: 'Student', cgpa: 8 }).valid).toBe(true);
    expect(validateCompanyRecord({ name: 'Acme' }).valid).toBe(true);
    expect(validateDriveRecord({ title: 'Drive', companyName: 'Acme' }).valid).toBe(true);
    expect(validateApplicationRecord({ studentRegisterNumber: '1', companyName: 'Acme' }).valid).toBe(true);
    expect(validateInterviewRoundRecord({ studentRegisterNumber: '1', companyName: 'Acme', roundName: 'Tech' }).valid).toBe(true);
  });

  it('rejects invalid placement records', () => {
    expect(validateStudentRecord({ name: 'No Register' }).valid).toBe(false);
    expect(validateCompanyRecord({ packageLpa: -1 }).valid).toBe(false);
    expect(validateDriveRecord({ title: 'No Company' }).valid).toBe(false);
  });
});
