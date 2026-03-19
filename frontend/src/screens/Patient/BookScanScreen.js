import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ScrollView } from 'react-native';
import api from '../../api/axios';

export default function BookScanScreen({ navigation }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  const handleBooking = async () => {
    try {
      await api.post('/bookings/', {
        date: date || '2026-03-20',
        time: time || '10:00:00',
      });
      Alert.alert('Success', 'Scan booked successfully!');
      navigation.goBack();
    } catch (error) {
      console.log(error.response?.data);
      Alert.alert('Error', 'Failed to book scan. Please check format.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{padding: 20}}>
        <View style={styles.card}>
          <Text style={styles.title}>Book a New Scan</Text>
          <Text style={styles.subtitle}>Please specify your preferred date and time.</Text>
          
          <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 2026-03-20"
            value={date}
            onChangeText={setDate}
          />
          
          <Text style={styles.label}>Time (HH:MM:SS)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 10:00:00"
            value={time}
            onChangeText={setTime}
          />
          
          <TouchableOpacity style={styles.primaryButton} onPress={handleBooking}>
            <Text style={styles.primaryButtonText}>Confirm Booking</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  card: { backgroundColor: '#FFF', padding: 24, borderRadius: 16, marginTop: 10, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: {width: 0, height: 4} },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2E8BC0', marginBottom: 5 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 20 },
  input: { borderWidth: 1, padding: 14, marginVertical: 10, borderRadius: 12, backgroundColor: '#F8F9FA', borderColor: '#E1E5EB', fontSize: 16 },
  label: { fontWeight: 'bold', color: '#555', marginTop: 10 },
  primaryButton: { backgroundColor: '#2E8BC0', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 25 },
  primaryButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});
