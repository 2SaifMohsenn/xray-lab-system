import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, SafeAreaView, Alert } from 'react-native';
import api from '../../api/axios';

export default function NotificationsScreen() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchItems(); }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const resp = await api.get('/notifications/');
      setItems(resp.data);
    } catch (err) {
      console.log(err);
      Alert.alert('Error', 'Failed to load notifications');
    } finally { setLoading(false); }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read/`);
      fetchItems();
    } catch (err) { console.log(err); Alert.alert('Error','Failed to mark read'); }
  };

  const renderItem = ({ item }) => (
    <View style={[styles.row, item.is_read ? {opacity:0.6} : null]}>
      <View style={{flex:1}}>
        <Text style={styles.msg}>{item.message}</Text>
        <Text style={styles.time}>{new Date(item.created_at).toLocaleString()}</Text>
      </View>
      {!item.is_read && (
        <TouchableOpacity style={styles.btn} onPress={() => markRead(item.id)}>
          <Text style={{color:'#fff'}}>Mark</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {loading ? <ActivityIndicator style={{marginTop:30}} size="large" color="#2E8BC0" /> : (
        <FlatList data={items} keyExtractor={(i)=>i.id.toString()} renderItem={renderItem} contentContainerStyle={{padding:16}} ListEmptyComponent={<Text style={{textAlign:'center',color:'#888',marginTop:30}}>No notifications</Text>} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container:{flex:1,backgroundColor:'#F8F9FA'},
  row:{backgroundColor:'#fff',padding:12,borderRadius:10,marginBottom:12,flexDirection:'row',alignItems:'center'},
  msg:{color:'#333'},
  time:{color:'#888',marginTop:6,fontSize:12},
  btn:{backgroundColor:'#2E8BC0',padding:8,borderRadius:8}
});
