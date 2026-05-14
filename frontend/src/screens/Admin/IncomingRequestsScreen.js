import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView, Alert } from 'react-native';
import api from '../../api/axios';
import { Ionicons } from '@expo/vector-icons';

export default function IncomingRequestsScreen() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchRequests(); }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/scan-requests/pending/');
      setRequests(resp.data);
    } catch (err) {
      console.log(err);
      Alert.alert('Error', 'Unable to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const handleConvert = async (id) => {
    try {
      // Simple default conversion: schedule today at 09:00:00
      const date = new Date().toISOString().slice(0,10);
      const time = '09:00:00';
      const resp = await api.patch(`/scan-requests/${id}/convert/`, { date, time });
      Alert.alert('Converted', `Appointment ${resp.data.id} created`);
      fetchRequests();
    } catch (err) {
      console.log(err.response?.data || err.message);
      Alert.alert('Error', 'Failed to convert request');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <Text style={styles.title}>{item.requesting_doctor}</Text>
        <Text style={styles.meta}>{new Date(item.created_at).toLocaleDateString()}</Text>
      </View>
      <Text style={styles.small}>Patient: {item.patient_id_shared}</Text>
      <Text style={styles.small}>Scan: {item.scan_type?.name || item.scan_type || '—'}</Text>
      <Text style={styles.small}>{item.reason}</Text>
      <View style={{flexDirection:'row', marginTop:10}}>
        <TouchableOpacity style={styles.actionOk} onPress={() => handleConvert(item.id)}>
          <Ionicons name="checkmark-circle" size={18} color="#fff" />
          <Text style={styles.actionText}> Convert</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {loading ? <ActivityIndicator style={{marginTop:40}} size="large" color="#2E8BC0" /> : (
        <FlatList data={requests} keyExtractor={(i)=>i.id.toString()} renderItem={renderItem} contentContainerStyle={{padding:20}} ListEmptyComponent={<Text style={{textAlign:'center',color:'#888',marginTop:40}}>No incoming requests</Text>} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F8F9FA'},
  card:{backgroundColor:'#fff',padding:16,borderRadius:12,marginBottom:12,shadowColor:'#000',shadowOpacity:0.05,elevation:2},
  rowBetween:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  title:{fontWeight:'700',color:'#2E8BC0'},
  meta:{color:'#999'},
  small:{color:'#444',marginTop:6},
  actionOk:{flexDirection:'row',alignItems:'center',backgroundColor:'#2E8BC0',padding:10,borderRadius:8},
  actionText:{color:'#fff',fontWeight:'700'}
});
