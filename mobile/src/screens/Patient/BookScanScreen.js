import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import api from '../../api/axios';

export default function BookScanScreen({ navigation }) {
  const [date, setDate] = useState('2026-03-20'); // Using simple strings for demonstration
  const [time, setTime] = useState('10:00:00');

  const handleBooking = async () => {
    try {
      await api.post('/bookings/', {
        date,
        time,
      });
      Alert.alert('Success', 'Scan booked successfully!');
      navigation.goBack();
    } catch (error) {
      console.log(error.response?.data);
      Alert.alert('Error', 'Failed to book scan. Please check format.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Book a new Scan</Text>
      <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        placeholder="YYYY-MM-DD"
        value={date}
        onChangeText={setDate}
      />
      
      <Text style={styles.label}>Time (HH:MM:SS)</Text>
      <TextInput
        style={styles.input}
        placeholder="HH:MM:SS"
        value={time}
        onChangeText={setTime}
      />
      <View style={{marginTop: 20}}>
        <Button title="Confirm Booking" onPress={handleBooking} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  input: { borderWidth: 1, padding: 10, marginVertical: 10, borderRadius: 5, backgroundColor: '#fff', borderColor: '#ccc' },
  label: { fontWeight: 'bold', color: '#555', marginTop: 10 }
});
