import { Star } from 'lucide-react'
import React from 'react'

type PopularTeam = {
  id: string
  name: string
  initials: string
  logoGradient: string
}

const popularTeams: PopularTeam[] = [
  {
    id: "arsenal",
    name: "Arsenal",
    initials: "AFC",
    logoGradient: "from-red-500/80 to-rose-600/40",
  },
  {
    id: "barcelona",
    name: "Barcelona",
    initials: "FCB",
    logoGradient: "from-[#003C8F]/80 to-[#A20330]/40",
  },
  {
    id: "bayern",
    name: "Bayern Munich",
    initials: "FCB",
    logoGradient: "from-red-600/80 to-red-900/30",
  },
  {
    id: "chelsea",
    name: "Chelsea",
    initials: "CFC",
    logoGradient: "from-blue-600/80 to-slate-900/40",
  },
  {
    id: "liverpool",
    name: "Liverpool",
    initials: "LFC",
    logoGradient: "from-red-500/90 to-orange-500/40",
  },
  {
    id: "man-city",
    name: "Manchester City",
    initials: "MCFC",
    logoGradient: "from-sky-500/80 to-cyan-700/40",
  },
  {
    id: "man-united",
    name: "Manchester United",
    initials: "MUFC",
    logoGradient: "from-[#DA291C]/90 to-[#6A1B1A]/40",
  },
  {
    id: "real-madrid",
    name: "Real Madrid",
    initials: "RM",
    logoGradient: "from-white/90 to-yellow-200/40",
  },
]

const Leaguesnews = () => {
  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-40">
        <div className="mb-10 space-y-5 rounded-3xl ">
          <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.4em] text-muted-foreground">
                        Lini Masa Saya
                    </p>
                    <h2 className="text-3xl font-black uppercase leading-tight text-foreground">
                        LINI MASA SAYA
                    </h2>
                </div>
                <button
                    type="button"
                    className="text-sm font-semibold uppercase tracking-wide text-muted-foreground transition hover:text-foreground"
                >
                    Tambahkan Tim Favorit <span className="text-primary">+</span>
                </button>
            </div>
            <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-foreground">
                    Tim Populer
                </p>
            </div>
            <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(170px,1fr))]">
                {popularTeams.map((team) => (
                    <div
                        key={team.id}
                        className="flex h-full flex-col items-center justify-between gap-5 rounded-2xl border border-border/60 bg-background/50 px-4 py-5 text-center shadow-sm transition hover:border-foreground/60 hover:bg-card"
                    >
                        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-card/80">
                            <div
                                className={`flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br ${team.logoGradient} text-[11px] font-black uppercase tracking-widest text-foreground`}
                            >
                                {team.initials}
                            </div>
                        </div>
                        <span className="text-sm font-semibold text-foreground">{team.name}</span>
                        <button
                            type="button"
                            className="flex w-full items-center justify-center gap-1 rounded-full border border-border px-3 py-2 text-[11px] font-semibold text-muted-foreground transition hover:border-primary hover:text-primary"
                        >
                            Ikuti <Star className="h-3 w-3" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </section>
  )
}

export default Leaguesnews
