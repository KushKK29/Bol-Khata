// Fuzzy customer matching: tolerant of spelling, script (Devanagari/Latin),
// and honorific suffixes like "ji", "bhai", "anna", "tai".
import { tokenize, skel, similarity } from './text.js';

const SUFFIXES = new Set(['ji', 'jee', 'bhai', 'bhaiya', 'bhaiyya', 'anna', 'akka', 'tai', 'didi', 'aunty', 'auntie', 'uncle', 'saab', 'sahab', 'saheb', 'sir', 'madam', 'mausi', 'chacha', 'chachi', 'kaka', 'kaki', 'dada', 'dadi', 'babu', 'seth', 'lala', 'bhabhi', 'garu', 'amma', 'appa', 'wala', 'wali', 'wale', 'mr', 'mrs', 'shri', 'shrimati'].map(skel));

export const nameKeys = s => tokenize(s).map(skel).filter(k => k && !SUFFIXES.has(k));

function tokenScore(queryKeys, targetKeys) {
  let score = 0;
  for (const q of queryKeys) {
    let best = 0;
    for (const t of targetKeys) {
      const sim = q === t ? 1 : (q.length >= 3 && t.length >= 3 ? similarity(q, t) : 0);
      if (sim > best) best = sim;
    }
    if (best >= 0.7) score += best;
  }
  return score;
}

/**
 * Rank customers against a spoken name.
 * @returns {Array} customers sharing the top score (empty = no match, 2+ = ambiguous).
 */
export function findCustomers(query, customers) {
  const q = nameKeys(query || '');
  if (!q.length) return [];
  const scored = customers.map(c => {
    const aliases = Array.isArray(c.aliases) ? c.aliases : JSON.parse(c.aliases || '[]');
    const score = Math.max(tokenScore(q, nameKeys(c.name)), ...aliases.map(a => tokenScore(q, nameKeys(a))));
    return { c, score };
  }).filter(x => x.score > 0);
  if (!scored.length) return [];
  const top = Math.max(...scored.map(x => x.score));
  return scored.filter(x => top - x.score < 0.15).map(x => x.c);
}
