import React, { createContext, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { loadData, saveData } from '../utils/storage';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

const hash = (email, password) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, email + ':' + password);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Au démarrage : on récupère la session enregistrée
  useEffect(() => {
    (async () => {
      try {
        const session = await SecureStore.getItemAsync('session');
        if (session) setUser(JSON.parse(session));
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const startSession = async (u) => {
    const session = { name: u.name, email: u.email };
    await SecureStore.setItemAsync('session', JSON.stringify(session));
    setUser(session);
  };

  const register = async (name, email, password) => {
    const mail = email.trim().toLowerCase();
    const users = await loadData('users', []);
    if (users.some((u) => u.email === mail)) {
      throw new Error('Cet e-mail est déjà utilisé.');
    }
    const newUser = { name: name.trim(), email: mail, passwordHash: await hash(mail, password) };
    await saveData('users', [...users, newUser]);
    await startSession(newUser);
  };

  const login = async (email, password) => {
    const mail = email.trim().toLowerCase();
    const users = await loadData('users', []);
    const found = users.find((u) => u.email === mail);
    if (!found || found.passwordHash !== (await hash(mail, password))) {
      throw new Error('E-mail ou mot de passe incorrect.');
    }
    await startSession(found);
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('session');
    setUser(null);
  };

  const updateName = async (name) => {
    const users = await loadData('users', []);
    await saveData('users', users.map((u) => (u.email === user.email ? { ...u, name } : u)));
    await startSession({ ...user, name });
  };

  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, updateName }}>
      {children}
    </AuthContext.Provider>
  );
}