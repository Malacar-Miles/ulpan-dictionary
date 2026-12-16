const pointedNames = new Map([
  ['פעל', 'פָּעַל'],
  ['נפעל', 'נִפְעַל'],
  ['פיעל', 'פִּעֵל'],
  ['פועל', 'פֻּעַל'],
  ['הפעיל', 'הִפְעִיל'],
  ['הופעל', 'הֻפְעַל'],
  ['התפעל', 'הִתְפַּעֵל'],
]);

export const binyanName = (name: string, showNiqqud: boolean) =>
  showNiqqud ? (pointedNames.get(name) ?? name) : name;

// Resolve pointed names before search strips the vowels that distinguish them.
const plainNames = new Map(
  [...pointedNames].map(([plain, pointed]) => [pointed.normalize(), plain]),
);
export const normalizeBinyanQuery = (query: string) =>
  query.replace(/[\p{L}\p{M}]+/gu, (word) => plainNames.get(word.normalize()) ?? word);
