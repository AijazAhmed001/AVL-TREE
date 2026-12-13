export const MAX_TREE_NODES = 300;
const MAX_SEQUENCE_LENGTH = 8192;

export function parseSafeInteger(raw: string): number {
  const text = raw.trim();
  if (text.length > 20 || !/^[+-]?\d+$/.test(text)) {
    throw new Error("Enter a whole number using digits only.");
  }
  const value = Number(text);
  if (!Number.isSafeInteger(value)) {
    throw new Error("That integer is outside the safely supported range.");
  }
  return value;
}

export function parseIntegerSequence(raw: string): number[] {
  if (raw.length > MAX_SEQUENCE_LENGTH) {
    throw new Error(`Sequence text is too long (maximum ${MAX_SEQUENCE_LENGTH} characters).`);
  }
  const text = raw.trim();
  if (!text) throw new Error("Enter at least one integer.");
  const values = text.split(/[\s,;]+/);
  if (values.length > MAX_TREE_NODES) {
    throw new Error(`A tree can contain at most ${MAX_TREE_NODES} nodes per operation.`);
  }
  return values.map(parseSafeInteger);
}
