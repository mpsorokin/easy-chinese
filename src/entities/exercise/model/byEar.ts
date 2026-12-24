// A word or phrase missed when it was only heard is a mistake of its own, next to the one of
// reading or writing it: "后天@ear", "phrases-1@ear".
const EAR = '@ear';

export const byEar = (item: string) => item + EAR;
export const isByEar = (item: string) => item.endsWith(EAR);
export const withoutEar = (item: string) =>
  isByEar(item) ? item.slice(0, -EAR.length) : item;
