let counter = 0;

/**
 * Generates a unique, DOM-safe ID string.
 */
export function createUid(prefix = "js"): string {
  counter += 1;
  return `${prefix}-${counter}`;
}
