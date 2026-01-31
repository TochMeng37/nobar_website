"use client"

import { useMemo, useState } from "react"

type UserAvatarProps = {
  name: string
  src?: string | null
}

const getInitials = (value: string) => {
  const cleaned = value.trim()
  if (!cleaned) return "U"
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return "U"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  const first = parts[0][0] ?? ""
  const last = parts[parts.length - 1][0] ?? ""
  return `${first}${last}`.toUpperCase()
}

export default function UserAvatar({ name, src }: UserAvatarProps) {
  const [imageError, setImageError] = useState(false)
  const initials = useMemo(() => getInitials(name), [name])
  const showImage = Boolean(src) && !imageError

  return (
    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-200 bg-zinc-50 text-xs font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
      {showImage ? (
        <img
          src={src ?? ""}
          alt={name}
          className="h-10 w-10 rounded-full object-cover"
          loading="lazy"
          onError={() => setImageError(true)}
        />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  )
}
