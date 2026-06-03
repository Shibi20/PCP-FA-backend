const text = (value, fallback = '') => String(value ?? fallback).replace(/\s+/g, ' ').trim();
const lower = (value, fallback = '') => text(value, fallback).toLowerCase();
const number = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const date = (value) => (value ? new Date(value) : undefined);
const source = (...parts) => parts.map((part) => text(part).toLowerCase()).filter(Boolean).join('-');

export const normalizePlacementRecord = (record = {}) => {
  const registerNumber = text(record.registerNumber || record.regNo || record.studentId || record.rollNo || record.rollNumber || record.id);
  const studentName = text(record.studentName || record.name || record.student || record.candidateName);
  const companyName = text(record.companyName || record.company || record.organization || record.employer);
  const role = text(record.role || record.jobRole || record.position || record.designation, 'software engineer');
  const driveTitle = text(record.driveTitle || record.title || `${companyName} ${role} Drive`);
  const roundName = text(record.roundName || record.interviewRound || record.round);

  return {
    student: {
      studentID: registerNumber,
      registerNumber,
      name: studentName,
      email: lower(record.email || record.studentEmail),
      department: lower(record.department || record.branch, 'unknown'),
      batch: text(record.batch || record.year || record.graduationYear, 'unknown'),
      cgpa: number(record.cgpa || record.gpa, 0),
      skills: Array.isArray(record.skills)
        ? record.skills.map((skill) => lower(skill)).filter(Boolean)
        : text(record.skills).split(',').map((skill) => lower(skill)).filter(Boolean),
      placementStatus: lower(record.placementStatus || record.studentStatus, 'eligible'),
      status: lower(record.placementStatus || record.studentStatus, 'eligible'),
      graduationYear: text(record.batch || record.year || record.graduationYear, 'unknown'),
      phone: text(record.phone || record.mobile || record.phoneNumber, 'not specified'),
      sourceId: text(record.studentSourceId || registerNumber),
      raw: record
    },
    company: {
      companyId: text(record.companySourceId || companyName),
      name: companyName,
      industry: lower(record.industry || record.domain, 'general'),
      website: text(record.website || record.companyWebsite),
      location: text(record.location || record.companyLocation, 'not specified'),
      packageLpa: number(record.packageLpa || record.package || record.ctc, 0),
      package: number(record.packageLpa || record.package || record.ctc, 0),
      eligibilityCgpa: number(record.eligibilityCgpa || record.minimumCgpa || record.minCgpa, 0),
      minimumCgpa: number(record.eligibilityCgpa || record.minimumCgpa || record.minCgpa, 0),
      eligibleDepartments: record.eligibleDepartments ? (Array.isArray(record.eligibleDepartments) ? record.eligibleDepartments : [record.eligibleDepartments]) : [],
      driveDate: date(record.driveDate || record.date || record.scheduledDate),
      role,
      status: lower(record.driveStatus || record.status, 'active'),
      staus: lower(record.driveStatus || record.status, 'active'),
      sourceId: text(record.companySourceId || companyName),
      raw: record
    },
    drive: {
      driveId: text(record.driveSourceId || source(companyName, role, record.driveDate || driveTitle)),
      title: driveTitle,
      companyName,
      role,
      driveDate: date(record.driveDate || record.date || record.scheduledDate),
      status: lower(record.driveStatus || record.status, 'open'),
      mode: text(record.mode || record.driveMode || 'on-campus'),
      location: text(record.driveLocation || record.location, 'campus'),
      registrationDeadline: date(record.registrationDeadline || record.deadline),
      rounds: record.rounds || [],
      packageLpa: number(record.packageLpa || record.package || record.ctc, 0),
      eligibilityCgpa: number(record.eligibilityCgpa || record.minimumCgpa || record.minCgpa, 0),
      sourceId: text(record.driveSourceId || source(companyName, role, record.driveDate || driveTitle)),
      raw: record
    },
    application: {
      applicationId: text(record.applicationSourceId || source(registerNumber, companyName, role)),
      studentRegisterNumber: registerNumber,
      companyName,
      role,
      status: lower(record.applicationStatus || record.selectionStatus || record.status, 'applied'),
      currentRound: roundName || 'Initial',
      appliedAt: date(record.appliedAt || record.applicationDate) || new Date(),
      sourceId: text(record.applicationSourceId || source(registerNumber, companyName, role)),
      raw: record
    },
    interviewRound: roundName
      ? {
          interviewId: text(record.roundSourceId || source(registerNumber, companyName, roundName)),
          studentRegisterNumber: registerNumber,
          companyName,
          round: roundName,
          roundName,
          roundType: lower(record.roundType || record.interviewType, 'technical'),
          interviewer: text(record.interviewer || 'not specified'),
          scheduledAt: date(record.interviewDate || record.scheduledAt),
          result: lower(record.roundResult || record.result, 'pending'),
          feedback: text(record.feedback),
          sourceId: text(record.roundSourceId || source(registerNumber, companyName, roundName)),
          raw: record
        }
      : null
  };
};
