// Age line: countdown before the birthday, "today" on it, a short afterglow after.
const WORDS = {
  18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty', 21: 'Twenty-one', 22: 'Twenty-two',
  23: 'Twenty-three', 24: 'Twenty-four', 25: 'Twenty-five',
}

export function ageLine(birthday) {
  const bd = new Date(birthday + 'T00:00:00')
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  let next = new Date(today.getFullYear(), bd.getMonth(), bd.getDate())
  if (next < today) next = new Date(today.getFullYear() + 1, bd.getMonth(), bd.getDate())
  const last = new Date(next.getFullYear() - 1, bd.getMonth(), bd.getDate())
  const until = Math.round((next - today) / 864e5)
  const since = Math.round((today - last) / 864e5)
  const ageNext = next.getFullYear() - bd.getFullYear()
  const ageLast = ageNext - 1
  if (until === 0) return (WORDS[ageNext] || ageNext) + ' today.'
  if (since <= 14) return (WORDS[ageLast] || ageLast) + ', and the celebration goes on.'
  if (until <= 30) return `Turning ${ageNext} in ${until} ${until === 1 ? 'day' : 'days'}.`
  return ''
}
