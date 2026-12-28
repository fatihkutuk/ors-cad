/**
 * Marks a section or solid whose corners are wanted, such as a polygon with a chosen number of sides.
 * The screen draws it the same; the exact kernel would otherwise take many short sides for a circle.
 */
export function cornered(k, item) {
  if (!k.M.cornered) return item;
  return k.trash((item instanceof k.M ? k.M : k.C).cornered(item));
}
