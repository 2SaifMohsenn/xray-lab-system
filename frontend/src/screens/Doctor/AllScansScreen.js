import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView, Image, Linking, RefreshControl } from 'react-native';
import api, { BASE_URL } from '../../api/axios';
import { Ionicons } from '@expo/vector-icons';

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

  const openReport = (reportUrl) => {
    if (!reportUrl) return;
    const uri = reportUrl.startsWith('http') ? reportUrl : `${BASE_URL}${reportUrl}`;
    Linking.openURL(uri).catch(err => console.error('An error occurred', err));
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="folder-open" size={24} color="#2E8BC0" />
        <Text style={styles.scanType}>{item.scan_type}</Text>
      </View>
      
      <View style={styles.detailsRow}>
        <Text style={styles.label}>Patient:</Text>
        <Text style={styles.patientName}>{item.patient_name || `ID: ${item.patient}`}</Text>
      </View>
      
      <View style={styles.detailsRow}>
        <Text style={styles.label}>Status:</Text>
        <Text style={[styles.status, item.status === 'completed' ? {color: '#A1D9A6'} : {color: '#e67e22'}]}>
          {item.status.toUpperCase()}
        </Text>
      </View>

      <View style={styles.detailsRow}>
        <Text style={styles.label}>Date:</Text>
        <Text style={styles.value}>{new Date(item.created_at).toLocaleDateString()}</Text>
      </View>

      {item.image && (
         <Image 
            source={{ uri: item.image.startsWith('http') ? item.image : `${BASE_URL}${item.image}` }} 
            style={styles.previewImage} 
            resizeMode="cover"
         />
      )}

      {item.report && (
        <TouchableOpacity style={styles.downloadBtn} onPress={() => openReport(item.report)}>
          <Ionicons name="document-text-outline" size={18} color="#2E8BC0" style={{marginRight: 8}} />
          <Text style={styles.downloadText}>View Report</Text>
        </TouchableOpacity>
      )}
      {!item.report && (
        <TouchableOpacity style={[styles.downloadBtn, {backgroundColor:'#2E8BC0'}]} onPress={() => navigation.navigate('Write Report', { appointmentId: item.id })}>
          <Ionicons name="pencil" size={18} color="#fff" style={{marginRight: 8}} />
          <Text style={[styles.downloadText, {color:'#fff'}]}>Write Report</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {loading ? (
        <ActivityIndicator style={{marginTop: 50}} size="large" color="#2E8BC0" />
      ) : scans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="medkit-outline" size={60} color="#CCC" />
          <Text style={styles.empty}>No scans available in system.</Text>
        </View>
      ) : (
        <FlatList
          data={scans}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{padding: 20}}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchAllScans} />}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: -50 },
  empty: { fontSize: 18, color: '#888', marginTop: 10 },
  card: { backgroundColor: '#FFF', padding: 20, marginBottom: 16, borderRadius: 16, elevation: 3, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, shadowOffset: {width: 0, height: 4} },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: '#EEE', paddingBottom: 10 },
  scanType: { fontSize: 18, fontWeight: 'bold', color: '#333333', marginLeft: 10 },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { color: '#666', fontSize: 14 },
  value: { color: '#333333', fontSize: 14, fontWeight: '500' },
  patientName: { color: '#2E8BC0', fontSize: 14, fontWeight: 'bold' },
  status: { fontSize: 14, fontWeight: 'bold' },
  previewImage: { width: '100%', height: 180, borderRadius: 12, marginTop: 15, backgroundColor: '#F0F0F0' },
  downloadBtn: { flexDirection: 'row', marginTop: 15, backgroundColor: '#E3F2FD', padding: 12, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  downloadText: { color: '#2E8BC0', fontWeight: 'bold', fontSize: 14 }
});
