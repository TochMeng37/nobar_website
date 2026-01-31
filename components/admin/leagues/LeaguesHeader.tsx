"use client"

type LeaguesHeaderProps = {
  title: string
  subtitle: string
}

export default function LeaguesHeader({ title, subtitle }: LeaguesHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-2xl font-semibold lexend-400">{title}</h1>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 lexend-400">
        {subtitle}
      </p>
    </div>
  )
}
