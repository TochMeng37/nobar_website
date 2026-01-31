export type LeagueTeam = {
  id: string
  slug: string
  name: string
  logo_url?: string | null
}

export type League = {
  id: string
  name: string
  slug?: string | null
  logo?: string | null
  teams?: LeagueTeam[]
}

export async function getLeagues(): Promise<League[]> {
  const res = await fetch("/api/leagues")
  const json = await res.json()
  return json.data
}
