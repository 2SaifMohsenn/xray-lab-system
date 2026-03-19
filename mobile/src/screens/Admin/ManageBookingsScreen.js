import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, Alert, Button } from 'react-native';
import api from '../../api/axios';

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

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.patch(`/bookings/${id}/`, { status });
      Alert.alert('Success', `Booking marked as ${status}`);
      fetchBookings();
    } catch (error) {
      Alert.alert('Error', 'Failed to update booking status');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.patientName}>Patient: {item.patient_name}</Text>
      <Text>Date: {item.date} | Time: {item.time}</Text>
      <Text style={[styles.status, item.status === 'confirmed' && {color: 'green'}]}>
        Status: {item.status}
      </Text>
      {item.status === 'pending' && (
        <View style={styles.btnRow}>
          <Button title="Confirm" color="green" onPress={() => handleUpdateStatus(item.id, 'confirmed')} />
          <View style={{width: 10}}/>
          <Button title="Cancel" color="red" onPress={() => handleUpdateStatus(item.id, 'cancelled')} />
        </View>
      )}
    </View>
  );

  if (loading) return <ActivityIndicator style={{marginTop: 50}} size="large" />;

  return (
    <View style={styles.container}>
      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={{padding: 20}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 10, borderRadius: 8, elevation: 2 },
  patientName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  status: { color: '#e67e22', marginTop: 5, fontWeight: '600' },
  btnRow: { flexDirection: 'row', marginTop: 15 }
});
