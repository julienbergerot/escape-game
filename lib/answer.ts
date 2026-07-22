/**
 * Comparaison souple des réponses : on ignore la casse, les accents et la
 * ponctuation, et on tolère quelques fautes de frappe (distance de Levenshtein
 * proportionnelle à la longueur du mot attendu).
 */

export function normalize(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // retire les accents
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  let curr = new Array<number>(n + 1);

  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

/**
 * Comparaison EXACTE (après normalisation), sans tolérance aux fautes.
 * À utiliser pour les codes/cadenas où « 12345 » ne doit pas accepter « 12346 ».
 */
export function matchesExact(input: string, accepted: string[]): boolean {
  const n = normalize(input);
  if (!n) return false;
  return accepted.some((a) => normalize(a) === n);
}

/**
 * Mode « mots requis » : la réponse doit CONTENIR un élément de chaque groupe.
 * ET entre les groupes, OU à l'intérieur d'un groupe.
 * Ex. groups = [["chambre"], ["margaux","morgan","margot"]].
 */
export function matchesContains(input: string, groups: string[][]): boolean {
  const n = normalize(input);
  if (!n) return false;
  return groups.every((group) =>
    group.some((alt) => {
      const a = normalize(alt);
      return a.length > 0 && n.includes(a);
    }),
  );
}

/** True si `input` correspond à l'une des réponses acceptées. */
export function matchesAnswer(input: string, accepted: string[]): boolean {
  const n = normalize(input);
  if (!n) return false;

  return accepted.some((ans) => {
    const a = normalize(ans);
    if (!a) return false;
    if (n === a) return true;
    // tolérance : 0 faute pour les mots courts, jusqu'à 2 pour les longs
    const tol = a.length <= 4 ? 0 : a.length <= 8 ? 1 : 2;
    return levenshtein(n, a) <= tol;
  });
}
