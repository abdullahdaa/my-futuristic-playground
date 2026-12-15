// Friendly checks for the 5-sentence story. Hints, never errors.

export const PAST_BANK = ['went', 'saw', 'played', 'felt', 'was'];
export const EXTRA_PAST = ['hopped', 'spun', 'pressed', 'watched', 'helped', 'had', 'found', 'looked', 'counted', 'ran', 'liked', 'made'];

export function splitSentences(text) {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const parts = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];
  return parts.map((s) => s.trim()).filter((s) => /[A-Za-z]/.test(s));
}

const ORD = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function checkStory(text) {
  const sentences = splitSentences(text);
  const lower = (text || '').toLowerCase();
  const words = lower.match(/[a-z']+/g) || [];
  const pastUsed = PAST_BANK.filter((w) => words.includes(w));
  const noCap = [];
  const noEnd = [];
  sentences.forEach((s, i) => {
    const first = s.match(/[A-Za-z]/);
    if (first && first[0] !== first[0].toUpperCase()) noCap.push(i);
    if (!/[.!?]$/.test(s)) noEnd.push(i);
  });
  const gaps = /_{2,}/.test(text || '');
  const n = sentences.length;
  const checks = [
    { id: 'five', ok: n === 5, hint: n < 5 ? `You have ${n}. Write ${5 - n} more.` : n > 5 ? `You have ${n}. Five is the goal.` : 'Five sentences. Great!' },
    { id: 'cap', ok: n > 0 && noCap.length === 0, hint: noCap.length ? `Sentence ${ORD[noCap[0]]}: start with a big letter.` : 'Big letters. Great!' },
    { id: 'end', ok: n > 0 && noEnd.length === 0, hint: noEnd.length ? `Sentence ${ORD[noEnd[0]]}: add . or ! or ?` : 'End marks. Great!' },
    { id: 'past', ok: pastUsed.length > 0, hint: pastUsed.length ? `You used: ${pastUsed.join(', ')}. Great!` : 'Use a past word: went, saw, played.' },
    { id: 'gaps', ok: !gaps, hint: gaps ? 'Fill all the blanks with your words.' : 'No blanks. Great!' },
  ];
  return { sentences, checks, allOk: checks.every((c) => c.ok), pastUsed };
}
