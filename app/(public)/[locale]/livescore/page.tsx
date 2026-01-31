const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8781").replace(/\/+$/, "")

type FixtureTeam = {
  id: number | null
  name: string
  logo?: string | null
  goals: number | null
}

type LiveFixture = {
  id: number
  status: "NS" | "LIVE" | "FT"
  minute: number | null
  kickoff: string
  home: FixtureTeam
  away: FixtureTeam
}

type LeagueFixtures = {
  league: {
    id: number
    name: string
    logo?: string | null
    country?: string | null
  }
  fixtures: LiveFixture[]
}

const formatTime = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" })
}

const formatCaptionDate = (value: string) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric", year: "numeric" })
}

const sanitizeDate = (value?: string) => {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value
  }
  return new Date().toISOString().slice(0, 10)
}

const padGoals = (goals: number | null) => (typeof goals === "number" ? goals : 0)

type LiveScorePageProps = {
  searchParams?: {
    date?: string
    tz?: string
  }
  params?: {
    locale: string
  }
}

export default async function LiveScorePage({ searchParams }: LiveScorePageProps) {
  const date = sanitizeDate(searchParams?.date)
  const tz = searchParams?.tz ?? "UTC"
  const url = `${API_BASE}/v1/public/fixtures?date=${encodeURIComponent(date)}&tz=${encodeURIComponent(tz)}`

  const response = await fetch(url, { cache: "no-store" })
  let payload: LeagueFixtures[] = []
  let source: string | null = null
  let error: string | null = null

  try {
    const json = await response.json()
    if (!response.ok || !json?.success) {
      error = json?.message ?? "Unable to load fixtures right now."
    } else {
      source = json.source ?? null
      payload = Array.isArray(json.data) ? json.data : []
    }
  } catch (err: any) {
    error = err?.message ?? "Unable to load fixtures right now."
  }

  const baseCaption = `Fixtures for ${formatCaptionDate(`${date}T00:00:00Z`)}`

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pb-12 sm:px-6 lg:px-0">
      <section className="rounded-[32px] border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-muted-foreground">live score</p>
            <h1 className="text-3xl font-semibold leading-tight text-foreground">
              {baseCaption}
            </h1>
            {source && (
              <p className="text-sm text-muted-foreground">Data source: {source}</p>
            )}
          </div>
          <form className="flex items-center gap-2" method="get">
            <label htmlFor="date" className="sr-only">
              Date
            </label>
            <input
              id="date"
              name="date"
              type="date"
              defaultValue={date}
              className="rounded-2xl border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            />
            <button
              type="submit"
              className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/80"
            >
              Go
            </button>
          </form>
        </div>
      </section>

      {error && (
        <div className="rounded-3xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive-foreground">
          {error}
        </div>
      )}

      {!error && payload.length === 0 && (
        <div className="rounded-3xl border border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
          No fixtures found for {formatCaptionDate(`${date}T00:00:00Z`)}.
        </div>
      )}

      <div className="flex flex-col gap-6">
        {payload.map((group) => (
          <section
            key={`league-${group.league.id}`}
            className="rounded-[32px] border border-border bg-card p-6 shadow-sm"
          >
            <header className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-muted-foreground">
                  {group.league.country ?? "International"}
                </p>
                <h2 className="text-xl font-semibold text-foreground">{group.league.name}</h2>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                {group.fixtures.length} matches
              </span>
            </header>

            <div className="mt-6 space-y-4">
              {group.fixtures.map((fixture) => (
                <div
                  key={`fixture-${fixture.id}`}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border/60 bg-background/90 p-4 shadow-sm sm:flex-row sm:items-center sm:gap-6"
                >
                  <div className="flex flex-1 flex-col gap-2">
                    <div>
                      <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
                        Home
                      </p>
                      <p className="text-base font-semibold text-foreground">{fixture.home.name}</p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.4em] text-muted-foreground">
                        Away
                      </p>
                      <p className="text-base font-semibold text-foreground">{fixture.away.name}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 items-center justify-center gap-3 text-center">
                    <span className="text-2xl font-bold text-foreground">
                      {padGoals(fixture.home.goals)} - {padGoals(fixture.away.goals)}
                    </span>
                    <div className="flex flex-col">
                      <span className="text-xs font-semibold uppercase tracking-[0.4em] text-muted-foreground">
                        {fixture.status}
                      </span>
                      <span className="text-sm text-muted-foreground">{formatTime(fixture.kickoff)} UTC</span>
                      {fixture.minute && fixture.status === "LIVE" && (
                        <span className="text-xs font-semibold text-emerald-500">{fixture.minute}'</span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
