"use client"

import Image from "next/image"
import { useLanguage } from "@/hook/useLanguage"

export function LegacyHero() {
  const t = useLanguage((state) => state.t)

  return (
    <section className="relative isolate w-full overflow-hidden bg-neutral-900 text-white">
      {/* Background collage */}
      <div className="absolute inset-0 -z-20">
        <Image
          src="https://assets.goal.com/images/v3/blt394e65b9d37635df/Social-16x9.png?auto=webp&format=pjpg&width=1080&quality=60"
          alt={t("legacyImageAlt")}
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
      </div>
      {/* Vignette + top/bottom gradients for readability */}
      <div className="absolute inset-x-0 bottom-0 h-48 -z-10 bg-gradient-to-t from-black via-black/70 to-transparent" />

      <div className="mx-auto flex min-h-[520px] w-full max-w-[1400px] flex-col justify-end px-4 pb-12 sm:px-6 lg:px-10">
        <div className="max-w-4xl bg-black/30 p-4 md:bg-transparent md:p-0">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/90">
            {t("legacyLabel")}
          </p>
          <h1 className="text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
            {t("legacyTitle")}
          </h1>
        </div>
      </div>
    </section>
  )
}
