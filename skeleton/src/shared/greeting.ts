/** Example of pure business logic shared by processes and covered by unit tests. */
export function buildGreeting(rawName: string, now: Date = new Date()): string {
  const name = rawName.trim().slice(0, 64) || 'stranger'
  const hour = now.getHours()
  const period = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening'
  return `Good ${period}, ${name}!`
}
