/**
 * Pure helper to swap an item up or down inside an ordered list.
 * Returns a new reordered array, or `null` if the move is out of bounds.
 */
export function swapOrderedItems<T extends { id: string }>(
  items: readonly T[],
  itemId: string,
  direction: 'up' | 'down',
): T[] | null {
  const copy = [...items];
  const idx = copy.findIndex((item) => item.id === itemId);
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;

  if (idx === -1 || targetIdx < 0 || targetIdx >= copy.length) {
    return null;
  }

  const current = copy[idx];
  const neighbor = copy[targetIdx];
  if (!current || !neighbor) {
    return null;
  }

  copy[idx] = neighbor;
  copy[targetIdx] = current;
  return copy;
}
