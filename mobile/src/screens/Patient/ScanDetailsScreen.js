import React from 'react';
import { View, Text, StyleSheet, Image, Button, Linking } from 'react-native';

export default function ScanDetailsScreen({ route }) {
  const { scan } = route.params;
  const BASE_URL = 'http://10.0.2.2:8000'; // Match emulator config for media

  const handleDownloadReport = async () => {
    if (!scan.report) return;
    const uri = scan.report.startsWith('http') ? scan.report : `${BASE_URL}${scan.report}`;
    Linking.openURL(uri).catch(err => console.error('An error occurred', err));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{scan.scan_type}</Text>
      <Text style={styles.info}>Status: {scan.status}</Text>
      <Text style={styles.info}>Doctor: {scan.doctor_name || 'N/A'}</Text>

      {scan.image ? (
        <Image 
          source={{ uri: scan.image.startsWith('http') ? scan.image : `${BASE_URL}${scan.image}` }} 
          style={styles.image} 
          resizeMode="contain"
        />
      ) : (
        <Text style={styles.noMedia}>No image uploaded yet</Text>
      )}

      {scan.report && (
        <View style={{marginTop: 20}}>
          <Button title="View/Download Report" onPress={handleDownloadReport} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 10, color: '#333' },
  info: { fontSize: 16, marginBottom: 5, color: '#555' },
  image: { width: '100%', height: 300, marginVertical: 20, backgroundColor: '#eee', borderRadius: 10 },
  noMedia: { textAlign: 'center', marginTop: 30, color: '#aaa', fontStyle: 'italic' }
});
