import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const MOCK_PATIENTS = [
  { id: 'P-001', name: 'Amina Khaled', age: 42, scanType: 'Chest X-ray', priority: 'high', progress: 35 },
  { id: 'P-002', name: 'Omar Farouk', age: 29, scanType: 'Abdomen', priority: 'critical', progress: 60 },
  { id: 'P-003', name: 'Lina H.', age: 67, scanType: 'Spine', priority: 'medium', progress: 10 },
  { id: 'P-004', name: 'Hassan M.', age: 50, scanType: 'Head CT', priority: 'low', progress: 0 },
];

const priorityColor = (p) => {
  switch (p) {
    case 'critical': return styles.magenta;
    case 'high': return styles.cyan;
    case 'medium': return styles.amber;
    default: return styles.lime;
  }
};

function PriorityPulse({ color }) {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.06, duration: 900, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0, duration: 900, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [scale]);
  return (
    <Animated.View style={[styles.pulseOuter, { transform: [{ scale }], borderColor: color }]} />
  );
}

function PatientCard({ item }) {
  const colorStyle = priorityColor(item.priority);
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9}>
      <View style={styles.cardLeft}>
        <View style={[styles.avatar, colorStyle]}> 
          <Text style={styles.avatarText}>{item.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</Text>
        </View>
        <PriorityPulse color={colorStyle.borderColor || '#00E6FF'} />
      </View>
      <View style={styles.cardBody}>
        <View style={styles.rowBetween}>
          <Text style={styles.patientName}>{item.name}</Text>
          <View style={[styles.statusChip, colorStyle]}> 
            <Text style={styles.statusText}>{item.priority.toUpperCase()}</Text>
          </View>
        </View>
        <Text style={styles.meta}>{item.id} · {item.age} yrs · {item.scanType}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.fill, { width: `${item.progress}%` }]} />
        </View>
        <View style={styles.cardFooter}>
          <View style={styles.time}> <Ionicons name="time" size={14} color="#9FB0BD" /> <Text style={styles.timeText}> 00:12:34</Text></View>
          <View style={styles.footerActions}>
            <Text style={styles.assign}>Tech: A.N.</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function AdminDashboard({ navigation }) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Text style={styles.title}>Lab Control · Dashboard</Text>
        <View style={styles.topStats}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Equipment Health</Text>
            <Text style={styles.statValue}>92%</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Today's Scans</Text>
            <Text style={styles.statValue}>48</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Pending Reports</Text>
            <Text style={styles.statValue}>12</Text>
          </View>
        </View>

        <View style={styles.topActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('Requests')}>
            <Ionicons name="infinite" size={18} color="#071A2B" />
            <Text style={styles.actionText}> Requests</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, {marginLeft:12}]} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications" size={18} color="#071A2B" />
            <Text style={styles.actionText}> Notifications</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.queueSection}>
        <Text style={styles.sectionTitle}>Patient Queue</Text>
        <FlatList
          data={MOCK_PATIENTS}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => <PatientCard item={item} />}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#071A2B', padding: 18 },
  title: { color: '#E6F3F9', fontSize: 22, fontWeight: '600' },
  topRow: { marginBottom: 18 },
  topStats: { flexDirection: 'row', gap: 12, marginTop: 12 },
  statCard: { backgroundColor: 'rgba(255,255,255,0.03)', padding: 14, borderRadius: 12, width: 220, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)' },
  statLabel: { color: '#9FB0BD', fontSize: 13 },
  statValue: { color: '#E6F3F9', fontSize: 28, fontWeight: '700', marginTop: 6 },
  queueSection: { flex: 1, marginTop: 6 },
  sectionTitle: { color: '#CFEAF6', fontSize: 18, marginBottom: 10, fontWeight: '600' },
  card: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 14, padding: 14, marginBottom: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.04)', shadowColor: '#000', shadowOpacity: 0.6, shadowRadius: 18 },
  cardLeft: { width: 64, alignItems: 'center', marginRight: 12 },
  avatar: { width: 54, height: 54, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0F2A3A', borderWidth: 2, borderColor: '#0F2A3A' },
  avatarText: { color: '#E6F3F9', fontWeight: '700' },
  pulseOuter: { position: 'absolute', top: -6, left: -6, width: 80, height: 80, borderRadius: 40, borderWidth: 8, opacity: 0.06 },
  cardBody: { flex: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  patientName: { color: '#E6F3F9', fontSize: 18, fontWeight: '700' },
  meta: { color: '#9FB0BD', marginTop: 6, marginBottom: 10 },
  statusChip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  statusText: { color: '#071A2B', fontWeight: '700' },
  progressBar: { height: 10, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 8, overflow: 'hidden', marginTop: 6 },
  fill: { height: '100%', backgroundColor: 'linear-gradient(90deg,#00E6FF,#8ef0ff)' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10, alignItems: 'center' },
  time: { flexDirection: 'row', alignItems: 'center' },
  timeText: { color: '#9FB0BD' },
  footerActions: { flexDirection: 'row', gap: 12 },
  assign: { color: '#9FB0BD' },
  cyan: { borderColor: '#00E6FF', backgroundColor: 'rgba(0,230,255,0.06)' },
  magenta: { borderColor: '#FF3BDE', backgroundColor: 'rgba(255,59,222,0.06)' },
  lime: { borderColor: '#9AFF5E', backgroundColor: 'rgba(154,255,94,0.04)' },
  amber: { borderColor: '#FFC857', backgroundColor: 'rgba(255,200,87,0.04)' },
  topActions: { flexDirection: 'row', marginTop: 14, alignItems: 'center' },
  actionBtn: { backgroundColor: '#E6F3F9', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10, flexDirection: 'row', alignItems: 'center' },
  actionText: { color: '#071A2B', fontWeight: '700' },
});
