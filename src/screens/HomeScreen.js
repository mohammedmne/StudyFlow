import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { getQuote } from '../services/api';
import { daysUntil } from '../utils/dates';

const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];
const PRIORITY_COLORS = { Haute: '#EF4444', Moyenne: '#F59E0B', Basse: '#22C55E' };
const PRIORITY_ORDER = { Haute: 0, Moyenne: 1, Basse: 2 };

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

function getToday() {
  const d = new Date();
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

// Petite carte de statistique colorée
function StatCard({ number, label, color, icon }) {
  return (
    <View style={[s.statCard, { backgroundColor: color }]}>
      <Text style={s.statIcon}>{icon}</Text>
      <Text style={s.statNumber}>{number}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const { tasks, exams } = useData();
  const [quote, setQuote] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadQuote = async () => {
    setLoading(true);
    setQuote(await getQuote());
    setLoading(false);
  };
  useEffect(() => {
    loadQuote();
  }, []);

  const pending = tasks
    .filter((t) => !t.done)
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  const doneCount = tasks.filter((t) => t.done).length;
  const upcomingExams = exams.filter((e) => daysUntil(e.date) >= 0);
  const nextExam = upcomingExams[0];
  const nextDays = nextExam ? daysUntil(nextExam.date) : null;
  const urgent = nextDays !== null && nextDays <= 3;

  return (
    <ScrollView style={s.container} contentContainerStyle={{ paddingBottom: 32 }}>
      {/* Bannière */}
      <View style={s.banner}>
        <Text style={s.date}>{getToday()}</Text>
        <Text style={s.hello}>
          {getGreeting()}, {user.name} 👋
        </Text>
        <Text style={s.bannerSub}>
          {pending.length === 0
            ? 'Rien à faire pour le moment, bravo !'
            : `Il te reste ${pending.length} tâche(s) à terminer.`}
        </Text>
      </View>

      {/* Statistiques */}
      <View style={s.statsRow}>
        <StatCard number={pending.length} label="À faire" color="#F59E0B" icon="📝" />
        <StatCard number={doneCount} label="Terminées" color="#22C55E" icon="✅" />
        <StatCard number={upcomingExams.length} label="Examens" color="#EC4899" icon="🎓" />
      </View>

      {/* Citation du jour */}
      <View style={s.quoteCard}>
        <Text style={s.quoteTitle}>✨ Citation du jour</Text>
        {loading ? (
          <ActivityIndicator color="#fff" style={{ marginVertical: 12 }} />
        ) : (
          <>
            <Text style={s.quoteText}>« {quote.quote} »</Text>
            <Text style={s.quoteAuthor}>— {quote.author}</Text>
            {quote.offline && (
              <Text style={s.offline}>Hors ligne : citation enregistrée dans l'application.</Text>
            )}
          </>
        )}
        <TouchableOpacity style={s.quoteButton} onPress={loadQuote}>
          <Text style={s.quoteButtonText}>🔄 Nouvelle citation</Text>
        </TouchableOpacity>
      </View>

      {/* Prochain examen */}
      <View style={[s.examCard, { borderLeftColor: urgent ? '#EF4444' : '#4F46E5' }]}>
        <Text style={s.sectionTitle}>🎯 Prochain examen</Text>
        {nextExam ? (
          <View style={s.examRow}>
            <View style={{ flex: 1 }}>
              <Text style={s.examSubject}>{nextExam.subject}</Text>
              <Text style={s.examDate}>{nextExam.date}</Text>
            </View>
            <View style={[s.daysBadge, { backgroundColor: urgent ? '#EF4444' : '#4F46E5' }]}>
              <Text style={s.daysNumber}>{nextDays}</Text>
              <Text style={s.daysLabel}>jour(s)</Text>
            </View>
          </View>
        ) : (
          <Text style={s.empty}>Aucun examen prévu. Profitez-en ! 🎉</Text>
        )}
      </View>

      {/* Tâches prioritaires */}
      <View style={s.tasksCard}>
        <Text style={s.sectionTitle}>🔥 Tâches prioritaires</Text>
        {pending.length === 0 ? (
          <Text style={s.empty}>Aucune tâche en attente.</Text>
        ) : (
          pending.slice(0, 3).map((t) => (
            <View key={t.id} style={s.taskRow}>
              <View style={[s.dot, { backgroundColor: PRIORITY_COLORS[t.priority] }]} />
              <View style={{ flex: 1 }}>
                <Text style={s.taskTitle}>{t.title}</Text>
                <Text style={s.taskMeta}>
                  {t.subject || 'Sans matière'} · {t.priority}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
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
    paddingBottom: 56,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  date: { color: '#C7D2FE', textTransform: 'capitalize', marginBottom: 4 },
  hello: { color: '#fff', fontSize: 26, fontWeight: 'bold' },
  bannerSub: { color: '#E0E7FF', marginTop: 6 },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: -32,
  },
  statCard: { flex: 1, marginHorizontal: 4, borderRadius: 16, padding: 14, alignItems: 'center', ...shadow },
  statIcon: { fontSize: 22 },
  statNumber: { color: '#fff', fontSize: 26, fontWeight: 'bold', marginTop: 4 },
  statLabel: { color: '#fff', fontSize: 12, marginTop: 2 },

  quoteCard: { backgroundColor: '#7C3AED', margin: 16, marginBottom: 12, padding: 18, borderRadius: 20, ...shadow },
  quoteTitle: { color: '#DDD6FE', fontWeight: 'bold', marginBottom: 10 },
  quoteText: { color: '#fff', fontSize: 17, fontStyle: 'italic', lineHeight: 24 },
  quoteAuthor: { color: '#DDD6FE', marginTop: 8, fontWeight: '600' },
  offline: { color: '#FDE68A', marginTop: 8, fontSize: 12 },
  quoteButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginTop: 14,
  },
  quoteButtonText: { color: '#fff', fontWeight: '600' },

  examCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 6,
    ...shadow,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#111827', marginBottom: 12 },
  examRow: { flexDirection: 'row', alignItems: 'center' },
  examSubject: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  examDate: { color: '#6B7280', marginTop: 2 },
  daysBadge: { borderRadius: 14, paddingVertical: 8, paddingHorizontal: 16, alignItems: 'center' },
  daysNumber: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  daysLabel: { color: '#fff', fontSize: 11 },

  tasksCard: { backgroundColor: '#fff', marginHorizontal: 16, padding: 16, borderRadius: 16, ...shadow },
  taskRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  dot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  taskTitle: { fontSize: 15, color: '#111827', fontWeight: '500' },
  taskMeta: { color: '#6B7280', fontSize: 12, marginTop: 2 },
  empty: { color: '#6B7280' },
});