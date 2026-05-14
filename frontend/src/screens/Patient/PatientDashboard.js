import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { AuthContext } from '../../utils/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function PatientDashboard({ navigation }) {
  const { user } = useContext(AuthContext);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{padding: 20}}>
        <Text style={styles.headerTitle}>Patient Dashboard</Text>
        <Text style={styles.headerSubtitle}>Welcome back, {user?.first_name || user?.username}</Text>

        <View style={styles.cardContainer}>
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Book Scan')}>
            <View style={[styles.iconBox, {backgroundColor: '#e3f2fd'}]}>
              <Ionicons name="calendar" size={30} color="#2E8BC0" />
            </View>
            <Text style={styles.cardTitle}>Book Scan</Text>
            <Text style={styles.cardSubtitle}>Schedule a new X-ray appointment</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('My Scans')}>
            <View style={[styles.iconBox, {backgroundColor: '#e8f5e9'}]}>
              <Ionicons name="document-text" size={30} color="#2e7d32" />
            </View>
            <Text style={styles.cardTitle}>My Scans</Text>
            <Text style={styles.cardSubtitle}>View past results and medical reports</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Profile')}>
            <View style={[styles.iconBox, {backgroundColor: '#f3e5f5'}]}>
              <Ionicons name="person" size={30} color="#8e24aa" />
            </View>
            <Text style={styles.cardTitle}>My Profile</Text>
            <Text style={styles.cardSubtitle}>Manage account settings</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Notifications')}>
            <View style={[styles.iconBox, {backgroundColor: '#fff7e6'}]}>
              <Ionicons name="notifications" size={30} color="#ff8c00" />
            </View>
            <Text style={styles.cardTitle}>Notifications</Text>
            <Text style={styles.cardSubtitle}>View messages and alerts</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#2E8BC0', marginTop: 10 },
  headerSubtitle: { fontSize: 16, color: '#666', marginBottom: 20 },
  cardContainer: { marginTop: 10 },
  card: { backgroundColor: '#FFF', padding: 20, borderRadius: 16, marginBottom: 16, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: {width: 0, height: 4}, flexDirection: 'column' },
  iconBox: { width: 60, height: 60, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#333333' },
  cardSubtitle: { fontSize: 14, color: '#888', marginTop: 5 }
});
