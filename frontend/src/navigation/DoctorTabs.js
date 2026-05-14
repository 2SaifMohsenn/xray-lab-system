import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import DoctorDashboard from '../screens/Doctor/DoctorDashboard';
import AllScansScreen from '../screens/Doctor/AllScansScreen';
import WriteReportScreen from '../screens/Doctor/WriteReportScreen';
import ProfileScreen from '../screens/Shared/ProfileScreen';
import NotificationsScreen from '../screens/Shared/NotificationsScreen';

const Tab = createBottomTabNavigator();

export default function DoctorTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Dashboard') iconName = focused ? 'pulse' : 'pulse-outline';
          else if (route.name === 'All Scans') iconName = focused ? 'medkit' : 'medkit-outline';
          else if (route.name === 'Write Report') iconName = focused ? 'pencil' : 'pencil-outline';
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
      <Tab.Screen name="Dashboard" component={DoctorDashboard} />
      <Tab.Screen name="All Scans" component={AllScansScreen} />
      <Tab.Screen name="Write Report" component={WriteReportScreen} />
      <Tab.Screen name="Notifications" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
