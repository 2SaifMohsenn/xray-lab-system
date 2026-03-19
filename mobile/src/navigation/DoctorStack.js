import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DoctorDashboard from '../screens/Doctor/DoctorDashboard';
import AllScansScreen from '../screens/Doctor/AllScansScreen';
import PatientScanDetailsScreen from '../screens/Doctor/PatientScanDetailsScreen';

const Stack = createNativeStackNavigator();

export default function DoctorStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Dashboard" component={DoctorDashboard} />
      <Stack.Screen name="AllScans" component={AllScansScreen} />
      <Stack.Screen name="ScanDetails" component={PatientScanDetailsScreen} />
    </Stack.Navigator>
  );
}
