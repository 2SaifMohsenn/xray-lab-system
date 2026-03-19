import React, { useContext } from 'react';
import { Tabs } from 'expo-router';
import { AuthContext } from '../../src/utils/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function TabLayout() {
  const { user } = useContext(AuthContext);

  if (!user) {
    // Avoid returning null to prevent Expo Router crash
    return (
      <Tabs screenOptions={{ headerShown: false }}>
        <Tabs.Screen name="index" options={{ href: null }} />
      </Tabs>
    ); 
  }

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#2E8BC0' },
        headerTintColor: '#fff',
        tabBarActiveTintColor: '#2E8BC0',
        tabBarInactiveTintColor: 'gray',
      }}>
      
      <Tabs.Screen
        name="index"
        options={{
          title: 'Dashboard',
          tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="book"
        options={{
          title: 'Book Scan',
          href: user.role === 'patient' ? '/book' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="add-circle" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="myscans"
        options={{
          title: 'My Scans',
          href: user.role === 'patient' ? '/myscans' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="document-text" color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="allscans"
        options={{
          title: 'All Scans',
          href: user.role === 'doctor' ? '/allscans' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="medkit" color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="managebookings"
        options={{
          title: 'Manage Bookings',
          href: user.role === 'admin' ? '/managebookings' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="calendar" color={color} size={size} />,
        }}
      />
      
      <Tabs.Screen
        name="uploadscan"
        options={{
          title: 'Upload Scan',
          href: user.role === 'admin' ? '/uploadscan' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="cloud-upload" color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="scanreports"
        options={{
          title: 'Scan Reports',
          href: user.role === 'admin' ? '/scanreports' : null,
          tabBarIcon: ({ color, size }) => <Ionicons name="document-attach" color={color} size={size} />,
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
