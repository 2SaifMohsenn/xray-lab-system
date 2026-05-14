import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import api from '../../api/axios';
import { Ionicons } from '@expo/vector-icons';

export default function WriteReportScreen({ navigation, route }) {
  const [appointmentId, setAppointmentId] = useState(route?.params?.appointmentId || null);
  const [findings, setFindings] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [reportFile, setReportFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (route?.params?.appointmentId) setAppointmentId(route.params.appointmentId);
  }, [route?.params]);

  const pickReport = async () => {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    // handle different expo versions: { canceled, assets } or { type: 'success', uri, name }
    if (res.canceled && res.assets && res.assets.length > 0) {
      setReportFile(res.assets[0]);
    } else if (res.type === 'success' || res.type === undefined) {
      // older shape
      setReportFile({ uri: res.uri, name: res.name || 'report.pdf', mimeType: res.mimeType || 'application/pdf' });
    }
  };

  const handleSubmit = async () => {
    if (!appointmentId) return Alert.alert('Missing', 'No appointment selected');
    if (!findings.trim()) return Alert.alert('Validation', 'Please enter findings');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('appointment', appointmentId);
      formData.append('findings', findings);
      formData.append('recommendations', recommendations);
      if (reportFile) {
        formData.append('report_file', {
          uri: reportFile.uri,
          name: reportFile.name || 'report.pdf',
          type: reportFile.mimeType || 'application/pdf',
        });
      }
      await api.post('/reports/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      Alert.alert('Saved', 'Diagnosis report submitted');
      setFindings(''); setRecommendations(''); setReportFile(null);
      // navigate back to scans
      navigation.navigate('All Scans');
    } catch (err) {
      console.log(err.response?.data || err.message);
      Alert.alert('Error', 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{padding: 20}}>
        <Text style={styles.title}>Write Diagnosis Report</Text>
        <Text style={styles.sub}>Appointment ID: {appointmentId || '—'}</Text>

        <Text style={styles.label}>Findings</Text>
        <TextInput value={findings} onChangeText={setFindings} multiline numberOfLines={6} style={styles.textarea} placeholder="Describe findings..." />

        <Text style={styles.label}>Recommendations (optional)</Text>
        <TextInput value={recommendations} onChangeText={setRecommendations} multiline numberOfLines={4} style={styles.textarea} placeholder="Treatment suggestions..." />

        <TouchableOpacity style={styles.fileBtn} onPress={pickReport}>
          <Ionicons name="document-text-outline" size={18} color="#2E8BC0" style={{marginRight: 8}} />
          <Text style={styles.fileText}>{reportFile ? reportFile.name : 'Attach PDF Report (optional)'}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Report</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  title: { fontSize: 22, fontWeight: '700', color: '#2E8BC0', marginBottom: 6 },
  sub: { color: '#666', marginBottom: 12 },
  label: { fontWeight: '700', color: '#444', marginTop: 12 },
  textarea: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginTop: 8, textAlignVertical: 'top', minHeight: 80, borderWidth: 1, borderColor: '#E7EEF6' },
  fileBtn: { flexDirection: 'row', alignItems: 'center', marginTop: 12, padding: 12, borderRadius: 10, backgroundColor: '#E8F5FF', borderWidth: 1, borderColor: '#d0eaff' },
  fileText: { color: '#2E8BC0' },
  submitBtn: { backgroundColor: '#2E8BC0', paddingVertical: 14, borderRadius: 12, marginTop: 20, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
});
