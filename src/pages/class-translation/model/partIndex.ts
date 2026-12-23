// The part from a ':part' parameter (from 1; none is the first), as an index into the
// parts; -1 when the parameter is not a part number.
export function partIndex(part: string | undefined) {
  const partId = part ?? '1';
  return /^[1-9]\d*$/.test(partId) ? Number(partId) - 1 : -1;
}

// The part to put in another address of the same page: undefined when this one names none.
export function partNumber(part: string | undefined) {
  const index = partIndex(part);
  return part === undefined || index < 0 ? undefined : index + 1;
}
