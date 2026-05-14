import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      if (token) {
        const response = await api.get('/user/');
        setUser(response.data);
      }
    } catch (error) {
      console.log('Error loading user', error?.response?.data || error.message || error);
      await AsyncStorage.removeItem('access_token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await api.post('/login/', { username, password });
      console.log('login response', response.data);
      await AsyncStorage.setItem('access_token', response.data.access);
      if (response.data.refresh) {
        await AsyncStorage.setItem('refresh_token', response.data.refresh);
      }
      await loadUser();
    } catch (err) {
      console.log('login error', err?.response?.data || err.message || err);
      Alert.alert('Login failed', (err?.response?.data && JSON.stringify(err.response.data)) || 'Invalid credentials or network error');
      throw err;
    }
  };

  const register = async (userData) => {
    try {
      const resp = await api.post('/register/', userData);
      console.log('register response', resp.data);
      return resp.data;
    } catch (err) {
      console.log('register error', err?.response?.data || err.message || err);
      Alert.alert('Registration failed', (err?.response?.data && JSON.stringify(err.response.data)) || 'Check input or network');
      throw err;
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('access_token');
    await AsyncStorage.removeItem('refresh_token');
    setUser(null);
  };

  const setFcmToken = async (token) => {
    try {
      const me = await api.get('/user/');
      await api.patch(`/users/${me.data.id}/`, { fcm_token: token });
      // update local user
      setUser((u) => ({ ...(u || {}), fcm_token: token }));
    } catch (err) {
      console.log('Failed to set fcm token', err);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setFcmToken }}>
      {children}
    </AuthContext.Provider>
  );
};
