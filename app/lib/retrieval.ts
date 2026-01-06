import { KB, type KBItem } from "./knowledge";

export function retrieve(question: string, k = 3): KBItem[] {
  const q = question.toLowerCase();
  const scored = KB.map((item) => {
    const hay = (item.title + " " + item.tags.join(" ") + " " + item.body).toLowerCase();
    let score = 0;
    for (const token of q.split(/\s+/)) {
      if (!token) continue;
      if (hay.includes(token)) score += 1;
    }
    return { item, score };
  })
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((x) => x.item);

  return scored;
}
