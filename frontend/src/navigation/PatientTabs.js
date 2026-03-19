import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import PatientDashboard from '../screens/Patient/PatientDashboard';
import BookScanScreen from '../screens/Patient/BookScanScreen';
import MyScansScreen from '../screens/Patient/MyScansScreen';
import ProfileScreen from '../screens/Shared/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function PatientTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Book Scan') iconName = focused ? 'add-circle' : 'add-circle-outline';
          else if (route.name === 'My Scans') iconName = focused ? 'document-text' : 'document-text-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2E8BC0',
        tabBarInactiveTintColor: 'gray',
        headerStyle: { backgroundColor: '#2E8BC0' },
        headerTintColor: '#fff',
      })}
    >
      <Tab.Screen name="Home" component={PatientDashboard} />
      <Tab.Screen name="Book Scan" component={BookScanScreen} />
      <Tab.Screen name="My Scans" component={MyScansScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
