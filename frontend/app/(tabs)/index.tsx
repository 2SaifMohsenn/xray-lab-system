import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { AuthContext } from '../../src/utils/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function DashboardIndex() {
  const { user } = useContext(AuthContext);
  const router = useRouter();

  if (user?.role === 'patient') {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{padding: 20}}>
          <Text style={styles.headerTitle}>Patient Dashboard</Text>
          <Text style={styles.headerSubtitle}>Welcome back, {user?.first_name || user?.username}</Text>

          <View style={styles.cardContainer}>
            <TouchableOpacity style={styles.card} onPress={() => router.push('/book')}>
              <View style={[styles.iconBox, {backgroundColor: '#e3f2fd'}]}>
                <Ionicons name="calendar" size={30} color="#2E8BC0" />
              </View>
              <Text style={styles.cardTitle}>Book Scan</Text>
              <Text style={styles.cardSubtitle}>Schedule a new X-ray appointment</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => router.push('/myscans')}>
              <View style={[styles.iconBox, {backgroundColor: '#e8f5e9'}]}>
                <Ionicons name="document-text" size={30} color="#A1D9A6" />
              </View>
              <Text style={styles.cardTitle}>My Scans</Text>
              <Text style={styles.cardSubtitle}>View past results and medical reports</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => router.push('/profile')}>
              <View style={[styles.iconBox, {backgroundColor: '#f3e5f5'}]}>
                <Ionicons name="person" size={30} color="#8e24aa" />
              </View>
              <Text style={styles.cardTitle}>My Profile</Text>
              <Text style={styles.cardSubtitle}>Manage account settings</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (user?.role === 'doctor') {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{padding: 20}}>
          <Text style={styles.headerTitle}>Doctor Dashboard</Text>
          <Text style={styles.headerSubtitle}>Welcome back, Dr. {user?.last_name || user?.username}</Text>

          <View style={styles.cardContainer}>
            <TouchableOpacity style={styles.card} onPress={() => router.push('/allscans')}>
              <View style={[styles.iconBox, {backgroundColor: '#e3f2fd'}]}>
                <Ionicons name="medkit" size={30} color="#2E8BC0" />
              </View>
              <Text style={styles.cardTitle}>Global Scans Directory</Text>
              <Text style={styles.cardSubtitle}>View all patient scans and manage reports</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => router.push('/profile')}>
              <View style={[styles.iconBox, {backgroundColor: '#f3e5f5'}]}>
                <Ionicons name="person" size={30} color="#8e24aa" />
              </View>
              <Text style={styles.cardTitle}>My Profile</Text>
              <Text style={styles.cardSubtitle}>Manage account settings</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (user?.role === 'admin') {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{padding: 20}}>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>Welcome back, {user?.username}</Text>

          <View style={styles.cardContainer}>
            <TouchableOpacity style={styles.card} onPress={() => router.push('/managebookings')}>
              <View style={[styles.iconBox, {backgroundColor: '#e3f2fd'}]}>
                <Ionicons name="calendar" size={30} color="#2E8BC0" />
              </View>
              <Text style={styles.cardTitle}>Manage Bookings</Text>
              <Text style={styles.cardSubtitle}>Review and approve appointments</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => router.push('/uploadscan')}>
              <View style={[styles.iconBox, {backgroundColor: '#fce4ec'}]}>
                <Ionicons name="cloud-upload" size={30} color="#e91e63" />
              </View>
              <Text style={styles.cardTitle}>Upload Scan</Text>
              <Text style={styles.cardSubtitle}>Submit new X-Ray records</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.card} onPress={() => router.push('/scanreports')}>
              <View style={[styles.iconBox, {backgroundColor: '#e8f5e9'}]}>
                <Ionicons name="document-attach" size={30} color="#A1D9A6" />
              </View>
              <Text style={styles.cardTitle}>Scan Reports</Text>
              <Text style={styles.cardSubtitle}>Append PDF results to scans</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return null;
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
