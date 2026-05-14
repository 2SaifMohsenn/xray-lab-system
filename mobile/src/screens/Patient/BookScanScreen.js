import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import api from '../../api/axios';

export default function BookScanScreen({ navigation }) {
  const [date, setDate] = useState('2026-03-20'); // Using simple strings for demonstration
  const [time, setTime] = useState('10:00:00');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  useEffect(() => {
    const loadDoctors = async () => {
      try {
        const res = await api.get('/doctors/');
        setDoctors(res.data || []);
      } catch (err) {
        console.log('Failed to load doctors', err);
      }
    };
    loadDoctors();
  }, []);

  const handleBooking = async () => {
    try {
      await api.post('/bookings/', {
        date,
        time,
          doctor: selectedDoctor,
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
      <Text style={styles.label}>Choose Doctor</Text>
      {doctors.length === 0 ? (
        <Text style={{color:'#666', marginVertical:8}}>No doctors available</Text>
      ) : (
        doctors.map(d => (
          <TouchableOpacity
            key={d.id}
            style={[styles.doctorItem, selectedDoctor === d.id && styles.doctorSelected]}
            onPress={() => setSelectedDoctor(d.id)}
          >
            <Text style={{color: selectedDoctor === d.id ? '#fff' : '#333'}}>{d.first_name ? `${d.first_name} ${d.last_name}` : d.username}</Text>
          </TouchableOpacity>
        ))
      )}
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
  ,doctorItem: { padding: 12, borderRadius: 10, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#E1E5EB', marginVertical: 6 }
  ,doctorSelected: { backgroundColor: '#2E8BC0', borderColor: '#2E8BC0' }
});
