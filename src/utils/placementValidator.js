const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);
const hasText = (value) => typeof value === 'string' && value.trim().length > 0;

export const validateStudentRecord = (student = {}) => {
  if (!isObject(student)) return { valid: false, reason: 'Student must be an object' };
  if (!hasText(student.studentID) && !hasText(student.registerNumber)) {
    return { valid: false, reason: 'Student register number/studentID is required' };
  }
  if (!hasText(student.name)) return { valid: false, reason: 'Student name is required' };
  if (student.cgpa !== undefined && (Number(student.cgpa) < 0 || Number(student.cgpa) > 10)) {
    return { valid: false, reason: 'Student CGPA must be between 0 and 10' };
  }
  return { valid: true };
};

export const validateCompanyRecord = (company = {}) => {
  if (!isObject(company)) return { valid: false, reason: 'Company must be an object' };
  if (!hasText(company.name)) return { valid: false, reason: 'Company name is required' };
  if (company.package !== undefined && Number(company.package) < 0) {
    return { valid: false, reason: 'Package must be positive' };
  }
  if (company.packageLpa !== undefined && Number(company.packageLpa) < 0) {
    return { valid: false, reason: 'Package must be positive' };
  }
  return { valid: true };
};

export const validateDriveRecord = (drive = {}) => {
  if (!isObject(drive)) return { valid: false, reason: 'Drive must be an object' };
  if (!hasText(drive.title)) return { valid: false, reason: 'Drive title is required' };
  if (!hasText(drive.companyName)) return { valid: false, reason: 'Drive company name is required' };
  if (drive.driveDate && Number.isNaN(new Date(drive.driveDate).getTime())) {
    return { valid: false, reason: 'Invalid drive date' };
  }
  return { valid: true };
};

export const validateApplicationRecord = (application = {}) => {
  if (!isObject(application)) return { valid: false, reason: 'Application must be an object' };
  if (!hasText(application.studentRegisterNumber)) return { valid: false, reason: 'Application student register number is required' };
  if (!hasText(application.companyName)) return { valid: false, reason: 'Application company name is required' };
  return { valid: true };
};

export const validateInterviewRoundRecord = (round = {}) => {
  if (!isObject(round)) return { valid: false, reason: 'Interview round must be an object' };
  if (!hasText(round.studentRegisterNumber)) return { valid: false, reason: 'Round student register number is required' };
  if (!hasText(round.companyName)) return { valid: false, reason: 'Round company name is required' };
  if (!hasText(round.roundName) && !hasText(round.round)) return { valid: false, reason: 'Round name is required' };
  return { valid: true };
};
