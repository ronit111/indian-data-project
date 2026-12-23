const FILLER = new Set(
  'a about am an and are as at be by can do does for from get go goes has have how i in india indian indias is it its many me much my of on or our per show tell that the their there this to us was we what when where which who why will with you your'.split(' '),
);
const SPELLING: Record<string, string> = { defense: 'defence', labor: 'labour', center: 'centre', program: 'programme' };

const wordsIn = (text: string) => text.toLowerCase().replace(/['’]/g, '').split(/[^\p{L}\p{N}.]+/u).filter(Boolean);
const matches = (word: string, asked: string) => word === asked || (asked.length > 2 && word.startsWith(asked)) || (word.length > 3 && asked.startsWith(word));

export function searchWords(query: string): string[] {
  const words = wordsIn(query).map((w) => SPELLING[w] ?? w);
  const useful = words.filter((w) => !FILLER.has(w));
  return useful.length ? useful : words;
}

/**
 * Ranks by the words that matter: a rare word such as "defence" counts for more than a
 * common one such as "spend", and a match in the name counts for more than in the note.
 */
export function rankByWords<T extends { name: string; subtitle: string }>(items: T[], query: string): T[] {
  const asked = searchWords(query);
  const rows = items.map((item) => ({ item, name: wordsIn(item.name), note: wordsIn(item.subtitle), score: 0 }));
  for (const q of asked) {
    const hits = rows
      .map((row) => ({ row, at: row.name.some((w) => matches(w, q)) ? 3 : row.note.some((w) => matches(w, q)) ? 1 : 0 }))
      .filter((h) => h.at);
    const rarity = Math.log(1 + rows.length / (hits.length || 1));
    for (const { row, at } of hits) row.score += at * rarity;
  }
  return rows
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.name.length - b.name.length)
    .map((r) => r.item);
}
