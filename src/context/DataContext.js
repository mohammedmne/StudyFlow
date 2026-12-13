import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { loadData, saveData } from '../utils/storage';

const DataContext = createContext();
export const useData = () => useContext(DataContext);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [exams, setExams] = useState([]);
  const [ready, setReady] = useState(false);

  // Chargement des données de l'utilisateur connecté
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setExams([]);
      setReady(false);
      return;
    }
    (async () => {
      setTasks(await loadData('tasks_' + user.email, []));
      setExams(await loadData('exams_' + user.email, []));
      setReady(true);
    })();
  }, [user?.email]);

  // Sauvegarde automatique à chaque modification
  useEffect(() => {
    if (user && ready) saveData('tasks_' + user.email, tasks);
  }, [tasks, ready]);
  useEffect(() => {
    if (user && ready) saveData('exams_' + user.email, exams);
  }, [exams, ready]);

  // ----- Tâches -----
  const addTask = (title, subject, priority) =>
    setTasks((prev) => [
      { id: Date.now().toString(), title, subject, priority, done: false },
      ...prev,
    ]);

  // NOUVEAU : modifier une tâche
  const updateTask = (id, changes) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));

  const toggleTask = (id) =>
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTask = (id) => setTasks((prev) => prev.filter((t) => t.id !== id));

  // ----- Examens -----
  const addExam = (subject, date) =>
    setExams((prev) =>
      [...prev, { id: Date.now().toString(), subject, date }].sort((a, b) =>
        a.date.localeCompare(b.date)
      )
    );

  // NOUVEAU : modifier un examen (on retrie par date après la modification)
  const updateExam = (id, changes) =>
    setExams((prev) =>
      prev
        .map((e) => (e.id === id ? { ...e, ...changes } : e))
        .sort((a, b) => a.date.localeCompare(b.date))
    );

  const deleteExam = (id) => setExams((prev) => prev.filter((e) => e.id !== id));

  return (
    <DataContext.Provider
      value={{
        tasks,
        exams,
        addTask,
        updateTask, // NOUVEAU
        toggleTask,
        deleteTask,
        addExam,
        updateExam, // NOUVEAU
        deleteExam,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}