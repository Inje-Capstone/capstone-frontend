export interface QuizPeriod { start: string; end: string }

export const todayInKorea = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date())
export const dayMs = 86_400_000

export function currentQuizPeriod(): QuizPeriod {
  const today = todayInKorea()
  return { start: today, end: today }
}
