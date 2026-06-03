import { describe, expect, it } from 'vitest';
import { normalizePlacementRecord } from '../utils/placementNormalizer.js';

describe('normalizePlacementRecord', () => {
  it('maps flexible placement records into all domain entities', () => {
    const result = normalizePlacementRecord({
      regNo: '22CS001',
      studentName: ' Shibi  B ',
      company: 'Acme',
      jobRole: 'Developer',
      round: 'HR'
    });

    expect(result.student.registerNumber).toBe('22CS001');
    expect(result.company.name).toBe('Acme');
    expect(result.drive.role).toBe('Developer');
    expect(result.application.companyName).toBe('Acme');
    expect(result.interviewRound.roundName).toBe('HR');
  });
});
