const FALLBACK = { quote: 'Un petit pas chaque jour mène loin.', author: 'StudyFlow' };

export async function getQuote() {
  try {
    const res = await fetch('https://dummyjson.com/quotes/random');
    if (!res.ok) throw new Error('Erreur serveur : ' + res.status);
    const data = await res.json();
    return { quote: data.quote, author: data.author, offline: false };
  } catch (e) {
    return { ...FALLBACK, offline: true };
  }
}