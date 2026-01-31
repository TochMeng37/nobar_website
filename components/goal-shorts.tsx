"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Play } from "lucide-react"
import Image from "next/image"

const shortsData = [
  {
    id: 1,
    thumbnail: "/placeholder-3g8x3.png",
    duration: "0:24",
    title: "Virgil van Dijk Hafal Di Luar Kepala Susunan Bek FIFPro World 11 Dalam...",
  },
  {
    id: 2,
    thumbnail: "/indonesian-futsal-player-interview-casual-clothing.jpg",
    duration: "0:44",
    title: "This Or That Bersama Bintang Timnas Futsal Indonesia Brian Ick",
  },
  {
    id: 3,
    thumbnail: "/placeholder-bk4ic.png",
    duration: "1:36",
    title: "Reaksi Evan Soumilena Setelah Indonesia Raih Emas Bersejarah SEA...",
  },
  {
    id: 4,
    thumbnail: "/placeholder-v9i49.png",
    duration: "1:08",
    title: "Hector Souto Persembahkan Emas SEA Games Untuk Semua...",
  },
  {
    id: 5,
    thumbnail: "/indonesia-futsal-team-celebrating-victory-red-jers.jpg",
    duration: "1:09",
    title: "Euforia Di Akhir Laga Kala Timnas Futsal Indonesia Dipastikan Sabet Emas...",
  },
  {
    id: 6,
    thumbnail: "/hector-souto-personal-story-interview-futsal.jpg",
    duration: "0:55",
    title: "Cerita Personal Hector Souto Mengalahkan & Raih Emas Futsal...",
  },
  {
    id: 7,
    thumbnail: "/football-player-training-session-gym.jpg",
    duration: "1:22",
    title: "Behind The Scenes: Latihan Intensif Timnas Indonesia...",
  },
]

export function GoalShorts() {
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScrollButtons = () => {
    if (scrollContainerRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
    }
  }

  useEffect(() => {
    checkScrollButtons()
  }, [])

  const scroll = (direction: "left" | "right") => {
    if (scrollContainerRef.current) {
      const scrollAmount = scrollContainerRef.current.clientWidth * 0.6 || 300
      scrollContainerRef.current.scrollBy({
        left: direction === "left" ? -scrollAmount : scrollAmount,
        behavior: "smooth",
      })
      setTimeout(checkScrollButtons, 300)
    }
  }

  return (
    <section className="relative isolate overflow-hidden bg-background py-12 text-foreground transition-colors">
      {/* Background art */}
      <div className="pointer-events-none absolute inset-0 -z-20 bg-[url('/goal-shorts-bg.jpg')] bg-cover bg-center" />
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-background/90 via-background/85 to-background/90" />

      <div className="relative mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-40">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="righteous-regular text-center text-3xl font-bold tracking-tight text-foreground sm:text-left sm:text-4xl">
            NOBAR SHORTS
          </h2>
          <div className="flex justify-center gap-3 sm:justify-end">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/70 text-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/70 text-foreground shadow-sm transition-all hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50"
              aria-label="Scroll right"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Shorts Carousel */}
        <div className="relative mt-6">
          <div
            ref={scrollContainerRef}
            onScroll={checkScrollButtons}
            className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 scrollbar-hide"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {shortsData.map((short) => (
              <div
                key={short.id}
                className="group w-[210px] flex-shrink-0 snap-start cursor-pointer sm:w-[230px] md:w-[250px] lg:w-[270px]"
              >
                {/* Thumbnail */}
                <div className="relative mb-3 aspect-[9/16] overflow-hidden rounded-xl bg-muted shadow-lg ring-1 ring-border/50 transition-colors">
                  <Image
                    src={short.thumbnail || "/placeholder.svg"}
                    alt={short.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/60 dark:via-black/30" />

                  {/* Corner bracket decoration */}
                  <div className="absolute right-3 top-3 h-6 w-6 text-foreground/80">
                    <div className="absolute right-0 top-0 h-3 w-[2px] bg-current"></div>
                    <div className="absolute right-0 top-0 h-[2px] w-3 bg-current"></div>
                  </div>

                  {/* Duration badge */}
                  <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-white backdrop-blur">
                    <span className="h-2 w-2 rounded-full bg-[#e64626]" aria-hidden="true" />
                    <Play className="h-3 w-3 fill-white text-white" />
                    <span>{short.duration}</span>
                  </div>
                </div>
                {/* Title */}
                <p className="line-clamp-3 text-sm font-semibold leading-tight text-foreground transition-colors group-hover:text-muted-foreground">
                  {short.title}
                </p>
              </div>
            ))}
          </div>

          {/* edge fades for nicer overflow */}
          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-12 bg-gradient-to-r from-background to-transparent sm:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-12 bg-gradient-to-l from-background to-transparent sm:block" />
        </div>
      </div>
    </section>
  )
}
