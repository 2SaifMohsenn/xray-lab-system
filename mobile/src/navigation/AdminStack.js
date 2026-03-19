import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminDashboard from '../screens/Admin/AdminDashboard';
import ManageBookingsScreen from '../screens/Admin/ManageBookingsScreen';
import UploadScanScreen from '../screens/Admin/UploadScanScreen';

const Stack = createNativeStackNavigator();

export default function AdminStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Dashboard" component={AdminDashboard} />
      <Stack.Screen name="ManageBookings" component={ManageBookingsScreen} />
      <Stack.Screen name="UploadScan" component={UploadScanScreen} />
    </Stack.Navigator>
  );
}
