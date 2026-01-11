import axios from 'axios';

const api = axios.create({
  baseURL: 'https://mail-fetcher.onrender.com/api',
  headers: { 'Content-Type': 'application/json' }
});

export const fetchData = async ({ method, url, data = null }) => {
  try {
    const response = await api({ method, url, data });
    return response.data;
  } catch (error) {
    console.error(`${method.toUpperCase()} request to ${url} failed:`, error);
    throw error;
  }
};
