import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// In development, you might need your local IP instead of localhost for Android emulators/physical devices.
// Default setup for an Android Emulator pointing to local machine:
const BASE_URL = 'http://10.0.2.2:8000/api'; 

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
