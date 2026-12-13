import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert,
} from 'react-native';
import { useData } from '../context/DataContext';
import { isValidDate, daysUntil } from '../utils/dates';

// Couleur selon le nombre de jours restants
function getUrgency(days) {
  if (days < 0) return { color: '#9CA3AF', label: 'Passé' };
  if (days <= 3) return { color: '#EF4444', label: 'Urgent' };
  if (days <= 14) return { color: '#F59E0B', label: 'Bientôt' };
  return { color: '#22C55E', label: 'Tranquille' };
}

export default function ExamsScreen() {
  const { exams, addExam, updateExam, deleteExam } = useData();
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const sorted = [...exams].sort((a, b) => a.date.localeCompare(b.date));
  const upcoming = sorted.filter((e) => daysUntil(e.date) >= 0);
  const next = upcoming[0];

  const resetForm = () => {
    setSubject('');
    setDate('');
    setEditingId(null);
    setError('');
  };

  const submit = () => {
    if (!subject.trim()) return setError('La matière est obligatoire.');
    if (!isValidDate(date)) return setError('Date invalide. Format : AAAA-MM-JJ (ex. 2027-01-20).');
    if (daysUntil(date) < 0) return setError('La date ne peut pas être dans le passé.');
    if (editingId) {
      updateExam(editingId, { subject: subject.trim(), date });
    } else {
      addExam(subject.trim(), date);
    }
    resetForm();
  };

  const startEdit = (exam) => {
    setEditingId(exam.id);
    setSubject(exam.subject);
    setDate(exam.date);
    setError('');
  };

  const confirmDelete = (id) =>
    Alert.alert('Supprimer', 'Supprimer cet examen ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          if (editingId === id) resetForm();
          deleteExam(id);
        },
      },
    ]);

  const header = (
    <View>
      {/* Bannière */}
      <View style={s.banner}>
        <Text style={s.bannerTitle}>Mes examens 🎓</Text>
        <Text style={s.bannerSub}>
          {upcoming.length === 0
            ? 'Aucun examen à venir.'
            : `${upcoming.length} examen(s) à venir`}
        </Text>
        {next && (
          <View style={s.nextBox}>
            <Text style={s.nextLabel}>Le prochain</Text>
            <Text style={s.nextText}>
              {next.subject} · dans {daysUntil(next.date)} jour(s)
            </Text>
          </View>
        )}
      </View>

      {/* Formulaire */}
      <View style={s.form}>
        <Text style={s.formTitle}>
          {editingId ? '✏️ Modifier l\'examen' : '➕ Nouvel examen'}
        </Text>
        <TextInput
          style={s.input}
          placeholder="Matière"
          value={subject}
          onChangeText={setSubject}
        />
        <TextInput
          style={s.input}
          placeholder="Date (AAAA-MM-JJ)"
          value={date}
          onChangeText={setDate}
          keyboardType="numbers-and-punctuation"
        />
        {error ? <Text style={s.error}>{error}</Text> : null}
        <View style={s.row}>
          <TouchableOpacity style={[s.button, { flex: 1 }]} onPress={submit}>
            <Text style={s.buttonText}>{editingId ? 'Enregistrer' : 'Ajouter'}</Text>
          </TouchableOpacity>
          {editingId && (
            <TouchableOpacity style={[s.button, s.cancel]} onPress={resetForm}>
              <Text style={s.buttonText}>Annuler</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Légende des couleurs */}
      <View style={s.legend}>
        <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: '#EF4444' }]} /><Text style={s.legendText}>≤ 3 jours</Text></View>
        <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: '#F59E0B' }]} /><Text style={s.legendText}>≤ 14 jours</Text></View>
        <View style={s.legendItem}><View style={[s.legendDot, { backgroundColor: '#22C55E' }]} /><Text style={s.legendText}>Plus tard</Text></View>
      </View>
    </View>
  );

  return (
    <FlatList
      style={s.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      data={sorted}
      keyExtractor={(e) => e.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={s.empty}>Aucun examen enregistré 🎉</Text>}
      renderItem={({ item }) => {
        const d = daysUntil(item.date);
        const urgency = getUrgency(d);
        return (
          <View style={[s.exam, { borderLeftColor: urgency.color }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.examTitle}>{item.subject}</Text>
              <Text style={s.examDate}>📅 {item.date}</Text>
              <Text style={[s.urgencyLabel, { color: urgency.color }]}>{urgency.label}</Text>
            </View>

            <View style={[s.badge, { backgroundColor: urgency.color }]}>
              <Text style={s.badgeNumber}>{d >= 0 ? d : '–'}</Text>
              <Text style={s.badgeLabel}>{d >= 0 ? 'jour(s)' : 'passé'}</Text>
            </View>

            <TouchableOpacity style={s.iconButton} onPress={() => startEdit(item)}>
              <Text style={s.icon}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.iconButton} onPress={() => confirmDelete(item.id)}>
              <Text style={s.icon}>🗑️</Text>
            </TouchableOpacity>
          </View>
        );
      }}
    />
  );
}

const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 3 },
  elevation: 3,
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },

  banner: {
    backgroundColor: '#EC4899',
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  bannerTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  bannerSub: { color: '#FCE7F3', marginTop: 4 },
  nextBox: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 14, padding: 12, marginTop: 14 },
  nextLabel: { color: '#FCE7F3', fontSize: 12 },
  nextText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginTop: 2 },

  form: { backgroundColor: '#fff', margin: 16, padding: 16, borderRadius: 16, ...shadow },
  formTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  input: { backgroundColor: '#F3F4F6', padding: 12, borderRadius: 10, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center' },
  error: { color: '#DC2626', marginBottom: 8 },
  button: { backgroundColor: '#EC4899', padding: 12, borderRadius: 10, alignItems: 'center' },
  cancel: { backgroundColor: '#9CA3AF', marginLeft: 8, paddingHorizontal: 18 },
  buttonText: { color: '#fff', fontWeight: 'bold' },

  legend: { flexDirection: 'row', justifyContent: 'center', marginBottom: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 8 },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { color: '#6B7280', fontSize: 12 },

  exam: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 14,
    borderRadius: 14,
    borderLeftWidth: 6,
    ...shadow,
  },
  examTitle: { fontSize: 17, fontWeight: 'bold', color: '#111827' },
  examDate: { color: '#6B7280', marginTop: 3 },
  urgencyLabel: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  badge: { borderRadius: 12, paddingVertical: 6, paddingHorizontal: 12, alignItems: 'center', marginRight: 4 },
  badgeNumber: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  badgeLabel: { color: '#fff', fontSize: 10 },
  iconButton: { padding: 6 },
  icon: { fontSize: 18 },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 32 },
});