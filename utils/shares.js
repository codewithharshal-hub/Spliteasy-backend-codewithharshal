// Amounts are whole paise (integers), so 1000 rupees = 100000
export function equalShares(amount, ids) {
  const base = Math.floor(amount / ids.length)
  const extra = amount % ids.length // leftover paise go to the first people
  return Object.fromEntries(ids.map((id, i) => [id, base + (i < extra ? 1 : 0)]))
}