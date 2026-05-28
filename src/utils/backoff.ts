export function calculateBackoff(attempt: number): number {
  if (attempt < 0) return 1000
  if (attempt >= 5) return 30000
  return 1000 * Math.pow(2, attempt)
}
