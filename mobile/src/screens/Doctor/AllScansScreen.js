import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import api from '../../api/axios';

export default function AllScansScreen({ navigation }) {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchAllScans();
    });
    return unsubscribe;
  }, [navigation]);

  const fetchAllScans = async () => {
    setLoading(true);
    try {
      const response = await api.get('/scans/');
      setScans(response.data);
    } catch (error) {
      console.log('Error fetching scans', error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('ScanDetails', { scan: item })}
    >
      <Text style={styles.scanType}>{item.scan_type}</Text>
      <Text style={styles.patientName}>Patient: {item.patient_name}</Text>
      <Text style={styles.status}>Status: {item.status}</Text>
      <Text style={styles.date}>{new Date(item.created_at).toLocaleDateString()}</Text>
    </TouchableOpacity>
  );

  if (loading) return <ActivityIndicator style={{marginTop: 50}} size="large" />;

  return (
    <View style={styles.container}>
      {scans.length === 0 ? (
        <Text style={styles.empty}>No scans found.</Text>
      ) : (
        <FlatList
          data={scans}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{padding: 20}}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f4f4' },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#888' },
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 10, borderRadius: 8, elevation: 2 },
  scanType: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  patientName: { color: '#2980b9', marginTop: 5, fontWeight: 'bold' },
  status: { color: '#e67e22', marginTop: 5, fontWeight: '600' },
  date: { color: '#7f8c8d', marginTop: 5, fontSize: 12 }
});
