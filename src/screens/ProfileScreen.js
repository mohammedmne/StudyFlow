import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { daysUntil } from '../utils/dates';
import { colors } from '../utils/colors';

export default function ProfileScreen() {
  const { user, logout, updateName } = useAuth();
  const { tasks, exams } = useData();
  const [name, setName] = useState(user.name);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  // Calculs pour les statistiques
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const upcomingExams = exams.filter((e) => daysUntil(e.date) >= 0);
  const nextExam = upcomingExams[0];
  const initial = user.name.trim().charAt(0).toUpperCase();

  const save = async () => {
    if (!name.trim()) {
      setIsError(true);
      return setMessage('Le nom ne peut pas être vide.');
    }
    try {
      await updateName(name.trim());
      setIsError(false);
      setMessage('Nom mis à jour ✅');
    } catch (e) {
      setIsError(true);
      setMessage('Impossible de mettre à jour le nom.');
    }
  };

  const confirmLogout = () =>
    Alert.alert('Déconnexion', 'Voulez-vous vraiment vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: logout },
    ]);

  return (
    <ScrollView style={s.container}>
      {/* Avatar */}
      <View style={s.header}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{initial}</Text>
        </View>
        <Text style={s.userName}>{user.name}</Text>
        <Text style={s.email}>{user.email}</Text>
      </View>

      {/* Statistiques */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Mes statistiques</Text>
        <View style={s.statsRow}>
          <View style={s.stat}>
            <Text style={s.statNumber}>{done}/{total}</Text>
            <Text style={s.statLabel}>Tâches terminées</Text>
          </View>
          <View style={s.stat}>
            <Text style={s.statNumber}>{upcomingExams.length}</Text>
            <Text style={s.statLabel}>Examens à venir</Text>
          </View>
        </View>

        <Text style={s.progressLabel}>Progression : {percent}%</Text>
        <View style={s.progressBar}>
          <View style={[s.progressFill, { width: `${percent}%` }]} />
        </View>
      </View>

      {/* Prochain examen */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Prochain examen</Text>
        {nextExam ? (
          <Text style={s.examText}>
            {nextExam.subject} : dans {daysUntil(nextExam.date)} jour(s)
          </Text>
        ) : (
          <Text style={s.examText}>Aucun examen prévu.</Text>
        )}
      </View>

      {/* Modifier le nom */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Modifier mon nom</Text>
        <TextInput style={s.input} value={name} onChangeText={setName} />
        {message ? (
          <Text style={[s.message, isError && { color: colors.danger }]}>{message}</Text>
        ) : null}
        <TouchableOpacity style={s.button} onPress={save}>
          <Text style={s.buttonText}>Enregistrer</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={[s.button, s.logout]} onPress={confirmLogout}>
        <Text style={s.buttonText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  header: { alignItems: 'center', marginVertical: 16 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 8,
  },
  avatarText: { color: '#fff', fontSize: 34, fontWeight: 'bold' },
  userName: { fontSize: 22, fontWeight: 'bold', color: colors.text },
  email: { color: colors.muted, marginTop: 2 },
  card: { backgroundColor: colors.card, padding: 16, borderRadius: 12, marginBottom: 12 },
  cardTitle: { fontWeight: 'bold', fontSize: 16, marginBottom: 10, color: colors.text },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 },
  stat: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: colors.primary },
  statLabel: { color: colors.muted, fontSize: 12, marginTop: 2 },
  progressLabel: { color: colors.muted, marginBottom: 6 },
  progressBar: { height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: 10, backgroundColor: colors.success },
  examText: { color: colors.text, fontSize: 15 },
  input: { backgroundColor: colors.background, padding: 12, borderRadius: 10 },
  message: { marginTop: 8, color: colors.success },
  button: { backgroundColor: colors.primary, padding: 12, borderRadius: 10, alignItems: 'center', marginTop: 12 },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  logout: { backgroundColor: colors.danger, marginBottom: 24 },
});