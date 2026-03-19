import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PatientDashboard from '../screens/Patient/PatientDashboard';
import BookScanScreen from '../screens/Patient/BookScanScreen';
import MyScansScreen from '../screens/Patient/MyScansScreen';
import ScanDetailsScreen from '../screens/Patient/ScanDetailsScreen';

const Stack = createNativeStackNavigator();

export default function PatientStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Dashboard" component={PatientDashboard} />
      <Stack.Screen name="BookScan" component={BookScanScreen} />
      <Stack.Screen name="MyScans" component={MyScansScreen} />
      <Stack.Screen name="ScanDetails" component={ScanDetailsScreen} />
    </Stack.Navigator>
  );
}
