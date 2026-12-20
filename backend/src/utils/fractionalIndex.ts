/**
 * Fractional indexing utilities for O(1) list reordering.
 * Uses floating point keys with standard spacing of 1000.
 */

export const INITIAL_GAP = 1000;

export const generateInitialOrder = (index: number): number => {
  return (index + 1) * INITIAL_GAP;
};

export const getOrderBetween = (
  prevOrder: number | null | undefined,
  nextOrder: number | null | undefined
): number => {
  // Case 1: Neither exists (first item in empty list)
  if (prevOrder == null && nextOrder == null) {
    return INITIAL_GAP;
  }

  // Case 2: Inserting at the beginning
  if (prevOrder == null && nextOrder != null) {
    if (nextOrder <= 0) {
      return nextOrder - INITIAL_GAP;
    }
    return nextOrder / 2;
  }

  // Case 3: Inserting at the end
  if (prevOrder != null && nextOrder == null) {
    return prevOrder + INITIAL_GAP;
  }

  // Case 4: Inserting between two items
  if (prevOrder != null && nextOrder != null) {
    if (prevOrder >= nextOrder) {
      // Degenerate/corrupted order, fallback to small delta
      return prevOrder + 0.5;
    }
    return (prevOrder + nextOrder) / 2;
  }

  return INITIAL_GAP;
};
