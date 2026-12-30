/** Stable shuffle so a check does not always put the correct option in the same slot. */
export function shuffleStable<T>(items: readonly T[], seed: string): T[] {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619);
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
    const j = Math.abs(hash) % (i + 1);
    const tmp = next[i]!;
    next[i] = next[j]!;
    next[j] = tmp;
  }
  return next;
}

export function choiceMatches(choice: number | null | undefined, correct: number): boolean {
  return choice === correct;
}

export function orderMatches(picked: readonly string[], steps: readonly string[]): boolean {
  return picked.length === steps.length && picked.every((step, i) => step === steps[i]);
}

export function decisionMatches(
  picked: readonly string[],
  items: readonly { id: string; isTarget: boolean }[],
): boolean {
  const targets = items.filter((item) => item.isTarget).map((item) => item.id);
  return targets.every((id) => picked.includes(id)) && picked.every((id) => targets.includes(id));
}

export function optionMatches(choiceId: string | null | undefined, correctId: string): boolean {
  return choiceId === correctId;
}
