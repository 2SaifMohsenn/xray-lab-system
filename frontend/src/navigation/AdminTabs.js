import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import AdminDashboard from '../screens/Admin/AdminDashboard';
import ManageBookingsScreen from '../screens/Admin/ManageBookingsScreen';
import UploadScanScreen from '../screens/Admin/UploadScanScreen';
import ScanReportsScreen from '../screens/Admin/ScanReportsScreen';
import ProfileScreen from '../screens/Shared/ProfileScreen';
import IncomingRequestsScreen from '../screens/Admin/IncomingRequestsScreen';
import NotificationsScreen from '../screens/Shared/NotificationsScreen';

const Tab = createBottomTabNavigator();

export default function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Manage Bookings') iconName = focused ? 'calendar' : 'calendar-outline';
          else if (route.name === 'Upload Scan') iconName = focused ? 'cloud-upload' : 'cloud-upload-outline';
          else if (route.name === 'Scan Reports') iconName = focused ? 'document-text' : 'document-text-outline';
          else if (route.name === 'Requests') iconName = focused ? 'infinite' : 'infinite-outline';
          else if (route.name === 'Notifications') iconName = focused ? 'notifications' : 'notifications-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2E8BC0',
        tabBarInactiveTintColor: 'gray',
        headerStyle: { backgroundColor: '#2E8BC0' },
        headerTintColor: '#fff',
      })}
    >
      <Tab.Screen name="Dashboard" component={AdminDashboard} />
      <Tab.Screen name="Manage Bookings" component={ManageBookingsScreen} />
      <Tab.Screen name="Upload Scan" component={UploadScanScreen} />
      <Tab.Screen name="Scan Reports" component={ScanReportsScreen} />
      <Tab.Screen name="Requests" component={IncomingRequestsScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
