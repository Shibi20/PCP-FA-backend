import axios from 'axios';

export const fetchPrivateDataset = async (token) => {
  const privateApiUrl = process.env.PRIVATE_API_URL;
  if (!privateApiUrl) {
    throw new Error('PRIVATE_API_URL is required');
  }

  const { data } = await axios.get(privateApiUrl, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  if (Array.isArray(data?.tasks)) {
    return data.tasks;
  }

  throw new Error('Private API response must contain an array dataset');
};
