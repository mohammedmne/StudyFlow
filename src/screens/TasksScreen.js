import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert,
} from 'react-native';
import { useData } from '../context/DataContext';

const PRIORITIES = ['Basse', 'Moyenne', 'Haute'];
const FILTERS = ['Toutes', 'À faire', 'Terminées'];
const PRIORITY_COLORS = { Haute: '#EF4444', Moyenne: '#F59E0B', Basse: '#22C55E' };

export default function TasksScreen() {
  const { tasks, addTask, updateTask, toggleTask, deleteTask } = useData();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [priority, setPriority] = useState('Moyenne');
  const [filter, setFilter] = useState('Toutes');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.done).length;
  const percent = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  const resetForm = () => {
    setTitle('');
    setSubject('');
    setPriority('Moyenne');
    setEditingId(null);
    setError('');
  };

  const submit = () => {
    if (!title.trim()) return setError('Le titre est obligatoire.');
    if (editingId) {
      updateTask(editingId, { title: title.trim(), subject: subject.trim(), priority });
    } else {
      addTask(title.trim(), subject.trim(), priority);
    }
    resetForm();
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setTitle(task.title);
    setSubject(task.subject);
    setPriority(task.priority);
    setError('');
  };

  const confirmDelete = (id) =>
    Alert.alert('Supprimer', 'Supprimer cette tâche ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          if (editingId === id) resetForm();
          deleteTask(id);
        },
      },
    ]);

  const shown = tasks.filter((t) =>
    filter === 'Toutes' ? true : filter === 'À faire' ? !t.done : t.done
  );

  const header = (
    <View>
      {/* Bannière */}
      <View style={s.banner}>
        <Text style={s.bannerTitle}>Mes tâches</Text>
        <Text style={s.bannerSub}>
          {doneCount} terminée(s) sur {total}
        </Text>
        <View style={s.progressBar}>
          <View style={[s.progressFill, { width: `${percent}%` }]} />
        </View>
        <Text style={s.percent}>{percent}%</Text>
      </View>

      {/* Formulaire */}
      <View style={s.form}>
        <Text style={s.formTitle}>
          {editingId ? '✏️ Modifier la tâche' : '➕ Nouvelle tâche'}
        </Text>
        <TextInput
          style={s.input}
          placeholder="Titre de la tâche"
          value={title}
          onChangeText={setTitle}
        />
        <TextInput
          style={s.input}
          placeholder="Matière (facultatif)"
          value={subject}
          onChangeText={setSubject}
        />

        <Text style={s.label}>Priorité</Text>
        <View style={s.row}>
          {PRIORITIES.map((p) => {
            const active = priority === p;
            return (
              <TouchableOpacity
                key={p}
                style={[
                  s.priorityChip,
                  { borderColor: PRIORITY_COLORS[p] },
                  active && { backgroundColor: PRIORITY_COLORS[p] },
                ]}
                onPress={() => setPriority(p)}
              >
                <Text style={[s.priorityText, active && { color: '#fff' }]}>{p}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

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

      {/* Filtres */}
      <View style={[s.row, { marginHorizontal: 16, marginBottom: 4 }]}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[s.filterChip, filter === f && s.filterChipOn]}
            onPress={() => setFilter(f)}
          >
            <Text style={filter === f ? s.filterTextOn : s.filterText}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <FlatList
      style={s.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
      data={shown}
      keyExtractor={(t) => t.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<Text style={s.empty}>Aucune tâche ici pour le moment 🎉</Text>}
      renderItem={({ item }) => (
        <View style={[s.task, { borderLeftColor: PRIORITY_COLORS[item.priority] }]}>
          <TouchableOpacity style={s.checkArea} onPress={() => toggleTask(item.id)}>
            <View style={[s.checkbox, item.done && s.checkboxOn]}>
              {item.done && <Text style={s.checkMark}>✓</Text>}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[s.taskTitle, item.done && s.done]}>{item.title}</Text>
              <View style={s.metaRow}>
                <View style={s.subjectBadge}>
                  <Text style={s.subjectText}>{item.subject || 'Sans matière'}</Text>
                </View>
                <Text style={[s.priorityLabel, { color: PRIORITY_COLORS[item.priority] }]}>
                  {item.priority}
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={s.iconButton} onPress={() => startEdit(item)}>
            <Text style={s.icon}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.iconButton} onPress={() => confirmDelete(item.id)}>
            <Text style={s.icon}>🗑️</Text>
          </TouchableOpacity>
        </View>
      )}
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
    backgroundColor: '#4F46E5',
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  bannerTitle: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  bannerSub: { color: '#E0E7FF', marginTop: 4, marginBottom: 14 },
  progressBar: { height: 10, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 5, overflow: 'hidden' },
  progressFill: { height: 10, backgroundColor: '#22C55E' },
  percent: { color: '#E0E7FF', marginTop: 6, textAlign: 'right', fontWeight: '600' },

  form: { backgroundColor: '#fff', margin: 16, padding: 16, borderRadius: 16, ...shadow },
  formTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  input: { backgroundColor: '#F3F4F6', padding: 12, borderRadius: 10, marginBottom: 8 },
  label: { color: '#6B7280', marginTop: 4, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center' },
  priorityChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 2,
    marginRight: 8,
    marginBottom: 8,
  },
  priorityText: { color: '#111827', fontWeight: '600' },
  error: { color: '#DC2626', marginBottom: 8 },
  button: { backgroundColor: '#4F46E5', padding: 12, borderRadius: 10, alignItems: 'center' },
  cancel: { backgroundColor: '#9CA3AF', marginLeft: 8, paddingHorizontal: 18 },
  buttonText: { color: '#fff', fontWeight: 'bold' },

  filterChip: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    marginRight: 8,
  },
  filterChipOn: { backgroundColor: '#7C3AED' },
  filterText: { color: '#111827' },
  filterTextOn: { color: '#fff', fontWeight: '600' },

  task: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 10,
    padding: 12,
    borderRadius: 14,
    borderLeftWidth: 6,
    ...shadow,
  },
  checkArea: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#9CA3AF',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  checkMark: { color: '#fff', fontWeight: 'bold' },
  taskTitle: { fontSize: 16, color: '#111827', fontWeight: '500' },
  done: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  subjectBadge: { backgroundColor: '#EEF2FF', borderRadius: 10, paddingVertical: 2, paddingHorizontal: 8, marginRight: 8 },
  subjectText: { color: '#4F46E5', fontSize: 12, fontWeight: '600' },
  priorityLabel: { fontSize: 12, fontWeight: '600' },
  iconButton: { padding: 6 },
  icon: { fontSize: 18 },
  empty: { textAlign: 'center', color: '#6B7280', marginTop: 32 },
});