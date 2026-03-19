import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from '../utils/AuthContext';
import { ActivityIndicator, View } from 'react-native';

import AuthStack from './AuthStack';
import PatientStack from './PatientStack';
import DoctorStack from './DoctorStack';
import AdminStack from './AdminStack';

export default function RootNavigator() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <View style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {!user ? (
        <AuthStack />
      ) : user.role === 'patient' ? (
        <PatientStack />
      ) : user.role === 'doctor' ? (
        <DoctorStack />
      ) : (
        <AdminStack />
      )}
    </NavigationContainer>
  );
}
