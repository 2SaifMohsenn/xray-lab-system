import React, { useState, useContext } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { AuthContext } from '../../utils/AuthContext';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('patient1'); // default value for quick testing
  const [password, setPassword] = useState('password123');
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    try {
      await login(username, password);
    } catch (error) {
      Alert.alert('Login failed', 'Invalid credentials or network issue');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>X-Ray Lab System</Text>
      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <View style={{marginVertical: 10}}>
        <Button title="Login" onPress={handleLogin} />
      </View>
      <View style={{marginVertical: 10}}>
        <Button title="Register" onPress={() => navigation.navigate('Register')} color="#888" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, textAlign: 'center', color: '#333' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginVertical: 10, borderRadius: 5, backgroundColor: '#fff' }
});
