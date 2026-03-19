import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import api from '../../api/axios';

export default function UploadScanScreen({ navigation }) {
  const [patientId, setPatientId] = useState('');
  const [scanType, setScanType] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const [reportUri, setReportUri] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickImage = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: 'image/*' });
    if (!result.canceled) {
      setImageUri(result.assets[0]);
    }
  };

  const pickReport = async () => {
    let result = await DocumentPicker.getDocumentAsync({ type: 'application/pdf' });
    if (!result.canceled) {
      setReportUri(result.assets[0]);
    }
  };

  const handleUpload = async () => {
    if (!patientId || !scanType) {
      Alert.alert('Error', 'Patient ID and Scan Type are required');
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
      });
    }

    if (reportUri) {
      formData.append('report', {
        uri: reportUri.uri,
        name: reportUri.name || 'report.pdf',
        type: reportUri.mimeType || 'application/pdf',
      });
    }

    try {
      await api.post('/scans/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Scan uploaded successfully!');
      navigation.goBack();
    } catch (error) {
      console.log(error.response?.data);
      Alert.alert('Error', 'Failed to upload scan. Ensure Patient ID exists.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload Scan Result</Text>
      
      <TextInput
        style={styles.input}
        placeholder="Patient ID (e.g., 1)"
        value={patientId}
        onChangeText={setPatientId}
        keyboardType="numeric"
      />
      
      <TextInput
        style={styles.input}
        placeholder="Scan Type (e.g., Chest X-Ray)"
        value={scanType}
        onChangeText={setScanType}
      />

      <View style={styles.btnRow}>
        <Button title="Pick Image" onPress={pickImage} />
        <Text style={styles.fileText}>{imageUri ? 'Image selected' : 'No image'}</Text>
      </View>

      <View style={styles.btnRow}>
        <Button title="Pick Report (PDF)" onPress={pickReport} />
        <Text style={styles.fileText}>{reportUri ? 'Report selected' : 'No report'}</Text>
      </View>

      <View style={{marginTop: 30}}>
        {loading ? <ActivityIndicator size="large" /> : <Button title="Upload Scan" onPress={handleUpload} color="green" />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, color: '#333' },
  input: { borderWidth: 1, padding: 10, marginVertical: 10, borderRadius: 5, backgroundColor: '#fafafa', borderColor: '#ccc' },
  btnRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  fileText: { marginLeft: 10, fontStyle: 'italic', color: '#666' }
});
