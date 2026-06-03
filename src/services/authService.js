import axios from 'axios';

export const getPublicToken = async (credentials = {}) => {
  const publicApiUrl = process.env.PUBLIC_API_URL;
  if (!publicApiUrl) {
    throw new Error('PUBLIC_API_URL is required');
  }

  const payload = {
    studentId: credentials.studentId || process.env.STUDENT_ID,
    password: credentials.password || process.env.STUDENT_PASSWORD
  };

  const { data } = await axios.post(publicApiUrl, payload);
  if (!data?.token) {
    throw new Error('Token missing from public API response');
  }

  return data.token;
};
