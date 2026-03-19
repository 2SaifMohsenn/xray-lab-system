import React, { useContext } from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import { AuthContext } from '../../utils/AuthContext';

export default function DoctorDashboard({ navigation }) {
  const { user, logout } = useContext(AuthContext);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Doctor Dashboard</Text>
      <Text style={styles.subtitle}>Welcome, Dr. {user?.last_name || user?.username}</Text>
      
      <View style={styles.btnContainer}>
        <Button title="View All Patient Scans" onPress={() => navigation.navigate('AllScans')} />
      </View>
      <View style={styles.btnContainer}>
        <Button title="Logout" onPress={logout} color="#e74c3c" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#f9f9f9' },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 10, textAlign: 'center', color: '#2c3e50' },
  subtitle: { fontSize: 18, marginBottom: 40, textAlign: 'center', color: '#7f8c8d' },
  btnContainer: { marginVertical: 10 }
});
