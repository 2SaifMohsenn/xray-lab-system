import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ScrollView } from 'react-native';
import api from '../../api/axios';

export default function BookScanScreen({ navigation }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [scanTypes, setScanTypes] = useState([]);
  const [selectedScanType, setSelectedScanType] = useState(null);

  useEffect(() => {
    fetchDoctors();
    fetchScanTypes();
  }, []);

  const fetchDoctors = async () => {
    try {
      const resp = await api.get('/users/?role=doctor');
      setDoctors(resp.data);
    } catch (err) {
      console.log('failed to load doctors', err?.response?.data || err.message || err);
    }
  };

  const fetchScanTypes = async () => {
    try {
      const resp = await api.get('/scantypes/');
      setScanTypes(resp.data);
      if (resp.data.length > 0) setSelectedScanType(resp.data[0].id);
    } catch (err) {
      console.log('failed to load scan types', err?.response?.data || err.message || err);
    }
  };

  const handleBooking = async () => {
    try {
      const payload = {
        date: date || '2026-03-20',
        time: time || '10:00:00',
        scan_type: selectedScanType,
      };
      if (selectedDoctor) payload.assigned_doctor = selectedDoctor;
      await api.post('/bookings/', payload);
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

          <Text style={styles.label}>Scan Type</Text>
          {scanTypes.map((s) => (
            <TouchableOpacity key={s.id} onPress={() => setSelectedScanType(s.id)} style={[styles.option, selectedScanType === s.id ? styles.optionSelected : null]}>
              <Text style={{color: selectedScanType === s.id ? '#fff' : '#333'}}>{s.name}</Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.label}>Preferred Doctor (optional)</Text>
          {doctors.length === 0 ? (
            <Text style={{color:'#666', marginBottom:10}}>No doctors available</Text>
          ) : (
            doctors.map(d => (
              <TouchableOpacity key={d.id} onPress={() => setSelectedDoctor(d.id)} style={[styles.option, selectedDoctor === d.id ? styles.optionSelected : null]}>
                <Text style={{color: selectedDoctor === d.id ? '#fff' : '#333'}}>{d.first_name ? `${d.first_name} ${d.last_name}` : d.username}</Text>
              </TouchableOpacity>
            ))
          )}
          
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
  ,option: { padding: 12, borderRadius: 10, backgroundColor: '#F1F6FA', marginTop: 8 }
  ,optionSelected: { backgroundColor: '#2E8BC0' }
});
