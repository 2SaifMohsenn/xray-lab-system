import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Ionicons } from '@expo/vector-icons';
import api from '../../src/api/axios';

export default function UploadScanScreen() {
  const [patientId, setPatientId] = useState('');
  const [scanType, setScanType] = useState('');
  const [imageUri, setImageUri] = useState<any>(null);
  const [reportUri, setReportUri] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: 'image/*' });
    if (!result.canceled) setImageUri(result.assets[0]);
  };

  const pickReport = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (!result.canceled) setReportUri(result.assets[0]);
  };

  const handleUpload = async () => {
    if (!patientId || !scanType) {
      Alert.alert('Validation Error', 'Patient ID and Scan Type are required');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('patient', patientId);
    formData.append('scan_type', scanType);
    formData.append('status', 'completed');

    if (imageUri) {
      formData.append('image', {
        uri: imageUri.uri,
        name: imageUri.name || 'scan.jpg',
        type: imageUri.mimeType || 'image/jpeg',
      } as any);
    }

    if (reportUri) {
      formData.append('report', {
        uri: reportUri.uri,
        name: reportUri.name || 'report.pdf',
        type: reportUri.mimeType || 'application/pdf',
      } as any);
    }

    try {
      await api.post('/scans/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Scan results uploaded system-wide.');
      setImageUri(null);
      setReportUri(null);
      setPatientId('');
      setScanType('');
    } catch (error: any) {
      console.log(error.response?.data);
      Alert.alert('Upload Failed', 'Ensure Patient ID exists and server is reachable.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.headerTitle}>Upload New Scan</Text>
      </View>
      <ScrollView contentContainerStyle={{padding: 20}}>
        <View style={styles.card}>
          <Text style={styles.label}>Patient ID</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 1"
            value={patientId}
            onChangeText={setPatientId}
            keyboardType="numeric"
          />
          
          <Text style={styles.label}>Scan Type</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Chest X-Ray"
            value={scanType}
            onChangeText={setScanType}
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>X-Ray Image File</Text>
            <TouchableOpacity style={styles.pickerBtn} onPress={pickImage}>
              <Ionicons name="image-outline" size={24} color="#2E8BC0" style={{marginRight: 10}} />
              <Text style={styles.pickerText}>{imageUri ? imageUri.name : 'Select Image File'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.pickerContainer}>
            <Text style={styles.label}>Medical Report (PDF)</Text>
            <TouchableOpacity style={styles.pickerBtn} onPress={pickReport}>
              <Ionicons name="document-text-outline" size={24} color="#2E8BC0" style={{marginRight: 10}} />
              <Text style={styles.pickerText}>{reportUri ? reportUri.name : 'Select PDF Report'}</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.primaryButton} onPress={handleUpload} disabled={loading}>
            {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.primaryButtonText}>Upload Scan Data</Text>}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  topBar: { padding: 20, backgroundColor: '#2E8BC0', borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#FFF' },
  card: { backgroundColor: '#FFF', padding: 24, borderRadius: 16, marginTop: 10, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: {width: 0, height: 4} },
  input: { borderWidth: 1, padding: 14, marginTop: 8, marginBottom: 16, borderRadius: 12, backgroundColor: '#F8F9FA', borderColor: '#E1E5EB', fontSize: 16 },
  label: { fontWeight: 'bold', color: '#555' },
  pickerContainer: { marginBottom: 16 },
  pickerBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#E3F2FD', padding: 14, borderRadius: 12, marginTop: 8, borderWidth: 1, borderColor: '#bbdefb', borderStyle: 'dashed' },
  pickerText: { color: '#2E8BC0', fontSize: 16, flexShrink: 1 },
  primaryButton: { backgroundColor: '#2E8BC0', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  primaryButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});
