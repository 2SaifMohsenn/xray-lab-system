import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView, Alert, RefreshControl } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import api from '../../src/api/axios';
import { Ionicons } from '@expo/vector-icons';

export default function ScanReportsScreen() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScans();
  }, []);

  const fetchScans = async () => {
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

  const handleUpdateReport = async (scanId: number) => {
    let result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (!result.canceled) {
      const file = result.assets[0];
      const formData = new FormData();
      formData.append('report', {
        uri: file.uri,
        name: file.name || 'updated_report.pdf',
        type: file.mimeType || 'application/pdf',
      } as any);
      formData.append('status', 'completed');

      try {
        await api.patch(`/scans/${scanId}/`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        Alert.alert('Success', 'Report attached securely.');
        fetchScans();
      } catch (error) {
        Alert.alert('Error', 'Failed to update scan report.');
      }
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Ionicons name="document-attach" size={24} color="#2E8BC0" />
        <Text style={styles.scanType}>{item.scan_type}</Text>
      </View>
      
      <View style={styles.detailsRow}>
        <Text style={styles.label}>Patient:</Text>
        <Text style={styles.value}>{item.patient_name || `ID: ${item.patient}`}</Text>
      </View>
      
      <View style={styles.detailsRow}>
        <Text style={styles.label}>Existing Report:</Text>
        <Text style={[styles.status, item.report ? {color: '#A1D9A6'} : {color: '#e74c3c'}]}>
          {item.report ? 'Available' : 'Missing'}
        </Text>
      </View>

      <TouchableOpacity style={styles.uploadBtn} onPress={() => handleUpdateReport(item.id)}>
        <Ionicons name="cloud-upload-outline" size={18} color="#2E8BC0" style={{marginRight: 8}} />
        <Text style={styles.uploadText}>{item.report ? 'Overwrite Report' : 'Attach New Report'}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>Review & Edit Reports</Text>
      </View>
      {loading ? (
        <ActivityIndicator style={{marginTop: 50}} size="large" color="#2E8BC0" />
      ) : scans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={60} color="#CCC" />
          <Text style={styles.empty}>No scans available to review.</Text>
        </View>
      ) : (
        <FlatList
          data={scans}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{padding: 20}}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchScans} />}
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
  scanType: { fontSize: 18, fontWeight: 'bold', color: '#333333', marginLeft: 10 },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  label: { color: '#666', fontSize: 14 },
  value: { color: '#333333', fontSize: 14, fontWeight: '500' },
  status: { fontSize: 14, fontWeight: 'bold' },
  uploadBtn: { flexDirection: 'row', marginTop: 15, backgroundColor: '#E3F2FD', padding: 12, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#bbdefb', borderStyle: 'dashed' },
  uploadText: { color: '#2E8BC0', fontWeight: 'bold' }
});
