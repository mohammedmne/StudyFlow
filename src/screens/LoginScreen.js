import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/colors';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    if (isRegister && !name.trim()) return setError('Le nom est obligatoire.');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setError('E-mail invalide.');
    if (password.length < 8) return setError('Le mot de passe doit contenir au moins 8 caractères.');
    setBusy(true);
    try {
      if (isRegister) await register(name, email, password);
      else await login(email, password);
    } catch (e) {
      setError(e.message || 'Une erreur est survenue.');
    }
    setBusy(false);
  };

  return (
    <SafeAreaView style={s.container}>
      <Text style={s.title}>StudyFlow</Text>
      <Text style={s.subtitle}>{isRegister ? 'Créer un compte' : 'Connexion'}</Text>

      {isRegister && (
        <TextInput style={s.input} placeholder="Nom" value={name} onChangeText={setName} />
      )}
      <TextInput
        style={s.input} placeholder="E-mail" autoCapitalize="none"
        keyboardType="email-address" value={email} onChangeText={setEmail}
      />
      <TextInput
        style={s.input} placeholder="Mot de passe (8 caractères min.)"
        secureTextEntry value={password} onChangeText={setPassword}
      />

      {error ? <Text style={s.error}>{error}</Text> : null}

      <TouchableOpacity style={s.button} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : (
          <Text style={s.buttonText}>{isRegister ? "S'inscrire" : 'Se connecter'}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => { setIsRegister(!isRegister); setError(''); }}>
        <Text style={s.link}>
          {isRegister ? 'Déjà un compte ? Se connecter' : 'Pas de compte ? Créer un compte'}
        </Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background },
  title: { fontSize: 36, fontWeight: 'bold', color: colors.primary, textAlign: 'center' },
  subtitle: { fontSize: 18, textAlign: 'center', marginBottom: 24, color: colors.muted },
  input: { backgroundColor: colors.card, padding: 14, borderRadius: 10, marginBottom: 12 },
  button: { backgroundColor: colors.primary, padding: 14, borderRadius: 10, alignItems: 'center', marginTop: 4 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: colors.primary, textAlign: 'center', marginTop: 16 },
  error: { color: colors.danger, marginBottom: 8 },
});