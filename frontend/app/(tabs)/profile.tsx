import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView } from 'react-native';
import { AuthContext } from '../../src/utils/AuthContext';
import { Ionicons } from '@expo/vector-icons';

export default function ProfileScreen() {
  const { user, logout } = useContext(AuthContext);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{padding: 20}}>
        <View style={styles.card}>
          <Ionicons name="person-circle" size={100} color="#2E8BC0" style={{alignSelf: 'center'}} />
          <Text style={styles.name}>{user?.first_name} {user?.last_name || user?.username}</Text>
          <Text style={styles.role}>{user?.role?.toUpperCase()}</Text>

          <View style={styles.infoRow}>
            <Ionicons name="mail" size={20} color="#555" />
            <Text style={styles.infoText}>{user?.email || 'No email provided'}</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Ionicons name="medical-outline" size={20} color="#555" />
            <Text style={styles.infoText}>Clinic Network Account</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Ionicons name="log-out-outline" size={20} color="#FFF" style={{marginRight: 10}} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  card: { backgroundColor: '#FFF', padding: 24, borderRadius: 16, marginBottom: 20, elevation: 3, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: {width: 0, height: 4} },
  name: { fontSize: 24, fontWeight: 'bold', color: '#333333', textAlign: 'center', marginTop: 10 },
  role: { fontSize: 14, color: '#2E8BC0', textAlign: 'center', fontWeight: 'bold', marginBottom: 20, letterSpacing: 1 },
  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EEE' },
  infoText: { fontSize: 16, color: '#555', marginLeft: 15 },
  logoutBtn: { flexDirection: 'row', backgroundColor: '#e74c3c', padding: 16, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  logoutText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' }
});
