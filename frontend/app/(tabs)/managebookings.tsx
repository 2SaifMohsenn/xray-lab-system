import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, Alert, TouchableOpacity, ActivityIndicator, SafeAreaView, RefreshControl } from 'react-native';
import api from '../../src/api/axios';
import { Ionicons } from '@expo/vector-icons';

export default function ManageBookingsScreen() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await api.get('/bookings/');
      setBookings(response.data);
    } catch (error) {
      console.log('Error fetching bookings', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/bookings/${id}/`, { status });
      Alert.alert('Success', `Booking marked as ${status}`);
      fetchBookings();
    } catch (error) {
      Alert.alert('Error', 'Failed to update booking status');
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="calendar" size={24} color="#2E8BC0" />
        <Text style={styles.patientName}>{item.patient_name || `Patient ID: ${item.patient}`}</Text>
      </View>
      
      <View style={styles.detailsRow}>
        <Text style={styles.label}>Scheduled For:</Text>
        <Text style={styles.value}>{item.date} at {item.time}</Text>
      </View>

      <View style={styles.detailsRow}>
        <Text style={styles.label}>Status:</Text>
        <Text style={[styles.status, item.status === 'confirmed' ? {color: '#A1D9A6'} : item.status === 'cancelled' ? {color: '#e74c3c'} : {color: '#f39c12'}]}>
          {item.status.toUpperCase()}
        </Text>
      </View>

      {item.status === 'pending' && (
        <View style={styles.btnRow}>
          <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#e8f5e9', borderColor: '#A1D9A6'}]} onPress={() => handleUpdateStatus(item.id, 'confirmed')}>
            <Ionicons name="checkmark-circle-outline" size={18} color="#A1D9A6" style={{marginRight: 5}}/>
            <Text style={[styles.actionText, {color: '#A1D9A6'}]}>Confirm</Text>
          </TouchableOpacity>
          <View style={{width: 10}}/>
          <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#fdecea', borderColor: '#e74c3c'}]} onPress={() => handleUpdateStatus(item.id, 'cancelled')}>
            <Ionicons name="close-circle-outline" size={18} color="#e74c3c" style={{marginRight: 5}}/>
            <Text style={[styles.actionText, {color: '#e74c3c'}]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>Manage Bookings</Text>
      </View>
      {loading ? (
        <ActivityIndicator style={{marginTop: 50}} size="large" color="#2E8BC0" />
      ) : bookings.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-clear-outline" size={60} color="#CCC" />
          <Text style={styles.empty}>No bookings currently available.</Text>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{padding: 20}}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchBookings} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  topBar: { padding: 20, backgroundColor: '#2E8BC0', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: -50 },
  empty: { fontSize: 18, color: '#888', marginTop: 10 },
  card: { backgroundColor: '#FFF', padding: 20, marginBottom: 16, borderRadius: 16, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: {width: 0, height: 4} },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 10 },
  patientName: { fontSize: 18, fontWeight: 'bold', color: '#333333', marginLeft: 10 },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { color: '#666', fontSize: 14 },
  value: { color: '#333333', fontSize: 14, fontWeight: '500' },
  status: { fontSize: 14, fontWeight: 'bold' },
  btnRow: { flexDirection: 'row', marginTop: 15, justifyContent: 'space-between' },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 10, borderWidth: 1 },
  actionText: { fontWeight: 'bold', fontSize: 14 }
});
