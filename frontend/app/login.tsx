import React, { useState, useContext, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ImageBackground, KeyboardAvoidingView, Platform, Animated } from 'react-native';
import { AuthContext } from '../src/utils/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useContext(AuthContext);
  const router = useRouter();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      })
    ]).start();
  }, [fadeAnim, scaleAnim]);

  const handleLogin = async () => {
    try {
      await login(username || 'patient1', password || 'password123');
    } catch (error) {
      Alert.alert('Login failed', 'Invalid credentials or network issue');
    }
  };

  return (
    <ImageBackground
      source={require('../assets/images/bk.jpg')}
      style={styles.backgroundImage}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.container}>

          <Animated.View style={[styles.cardContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
            <View style={styles.glassCard}>

              <View style={styles.headerContainer}>
                <Ionicons name="scan-circle-outline" size={60} color="#45B0D4" style={{ alignSelf: 'center', marginBottom: 10 }} />
                <Text style={styles.title}>System Access</Text>
                <Text style={styles.subtitle}>Radiology Workstation</Text>
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Username</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="person-outline" size={20} color="#45B0D4" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter username"
                    placeholderTextColor="#A9B3C1"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                  />
                </View>
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Password</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="lock-closed-outline" size={20} color="#45B0D4" style={styles.icon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter password"
                    placeholderTextColor="#A9B3C1"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                  />
                </View>
              </View>

              <TouchableOpacity style={styles.loginButton} onPress={handleLogin} activeOpacity={0.8}>
                <Ionicons name="lock-open" size={20} color="#FFF" style={{ marginRight: 8 }} />
                <Text style={styles.loginButtonText}>Login</Text>
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={styles.footerText}>Need access?</Text>
                <TouchableOpacity onPress={() => router.push('/register')}>
                  <Text style={styles.footerLink}> Request Account</Text>
                </TouchableOpacity>
              </View>

            </View>
          </Animated.View>

        </KeyboardAvoidingView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  backgroundImage: { flex: 1, width: '100%', height: '100%' },
  overlay: { flex: 1, backgroundColor: 'rgba(0, 15, 30, 0.4)' },
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  cardContainer: { width: '100%', maxWidth: 420, borderRadius: 24, overflow: 'hidden', elevation: 15, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 30, shadowOffset: { width: 0, height: 15 } },
  glassCard: { padding: 35, backgroundColor: 'rgba(10, 25, 45, 0.75)', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.15)' },
  headerContainer: { marginBottom: 35 },
  title: { fontSize: 26, fontWeight: '700', color: '#FFFFFF', textAlign: 'center', letterSpacing: 1 },
  subtitle: { fontSize: 14, color: '#A9B3C1', textAlign: 'center', marginTop: 4, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 2 },
  inputWrapper: { marginBottom: 20 },
  inputLabel: { color: '#E0E6ED', fontSize: 13, fontWeight: '600', marginBottom: 8, marginLeft: 4, letterSpacing: 0.5 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 12, paddingHorizontal: 16, height: 54, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  icon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, color: '#1A2A3A', fontWeight: '500' },
  loginButton: { flexDirection: 'row', backgroundColor: '#007AFF', height: 54, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 15, shadowColor: '#007AFF', shadowOpacity: 0.4, shadowRadius: 15, shadowOffset: { width: 0, height: 6 } },
  loginButtonText: { color: '#FFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 30 },
  footerText: { color: '#A9B3C1', fontSize: 14, fontWeight: '400' },
  footerLink: { color: '#45B0D4', fontSize: 14, fontWeight: '600' }
});
