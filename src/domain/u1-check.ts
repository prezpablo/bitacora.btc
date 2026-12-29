export const U1_CHECK_PASS = 4;
export const U1_CHECK_TOTAL = 5;

export type U1CheckOption = {
  id: string;
  text: string;
};

export type U1CheckQuestion = {
  id: string;
  sceneId: string;
  prompt: string;
  options: U1CheckOption[];
  correctId: string;
};

export type ShuffledU1Question = U1CheckQuestion & {
  options: U1CheckOption[];
};

/** Fisher–Yates. `rng` returns a float in [0, 1). */
export function shuffleList<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const a = next[i]!;
    next[i] = next[j]!;
    next[j] = a;
  }
  return next;
}

export function shuffleU1Questions(
  questions: readonly U1CheckQuestion[],
  rng: () => number = Math.random,
): ShuffledU1Question[] {
  return questions.map((question) => ({
    ...question,
    options: shuffleList(question.options, rng),
  }));
}

export function scoreU1Check(
  questions: readonly U1CheckQuestion[],
  answers: Record<string, string>,
): { score: number; passed: boolean; missedSceneIds: string[] } {
  const missedSceneIds: string[] = [];
  let score = 0;
  for (const question of questions) {
    if (answers[question.id] === question.correctId) score += 1;
    else if (!missedSceneIds.includes(question.sceneId)) missedSceneIds.push(question.sceneId);
  }
  return { score, passed: score >= U1_CHECK_PASS, missedSceneIds };
}

export function mulberry32(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
