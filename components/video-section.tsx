"use client"

import { useState } from "react"
import Image from "next/image"
import { Play, Volume2, VolumeX, Maximize, Clock, MessageSquare } from "lucide-react"
import Link from "next/link"

interface VideoCard {
  id: number
  thumbnail: string
  category: string
  title: string
  date: string
  comments: number
}

const featuredVideo = {
  thumbnail: "/esports-world-cup-staging-event-sunset.jpg",
  title: "EWC: Behind the curtain: staging the esports World Cup",
  duration: "2:07",
  embedUrl: "https://www.youtube.com/embed/NO2gUzj4wbQ",
  article: {
    tags: ["Brazil", "M. Cunha"],
    headline: "Cunha membahas pengalaman 'sangat menyakitkan' bersama Brasil",
    description:
      "Penyerang Manchester United Matheus Cunha telah membahas bagaimana dia tumbuh sebagai pemain dan pribadi sejak...",
    date: "13 Nov 2025",
    comments: 0,
  },
}

const videoCards: VideoCard[] = [
  {
    id: 1,
    thumbnail: "/persib-bandung-football-team-celebration-blue-jers.jpg",
    category: "Persib Bandung",
    title: "Transformasi Besar Persib: Dari Produk Lifestyle Hingga Rencana Museum di GBLA",
    date: "15 Nov 2025",
    comments: 0,
  },
  {
    id: 2,
    thumbnail: "/persib-jersey-presentation-brazil-fans-celebration.jpg",
    category: "Persib Bandung",
    title:
      "Persib Naik Level: Tak Cuma Kreatif Soal Perkenalan Pemain, Tapi Juga Jersey Baru 'City Of Champions'",
    date: "14 Nov 2025",
    comments: 0,
  },
  {
    id: 3,
    thumbnail: "/bandung-mayor-football-interview-red-background.jpg",
    category: "Persib Bandung",
    title: "Karangan Bunga Frans Putros: Cara Unik Persib Yang Sampai 'Dijaga' Walikota Bandung",
    date: "14 Nov 2025",
    comments: 0,
  },
  {
    id: 4,
    thumbnail: "/football-player-presentation-press-conference-blue.jpg",
    category: "Persib Bandung",
    title: "Romantisme Persib & Media Bandung: Gebrakan Pangeran Biru Untuk Perkenalkan Pemain Baru",
    date: "13 Nov 2025",
    comments: 0,
  },
]

export function VideoSection() {
  const [isMuted, setIsMuted] = useState(true)
  const [currentTime] = useState("0:00")
  const [isPlaying, setIsPlaying] = useState(false)
  const youtubeWatchUrl = "https://youtu.be/NO2gUzj4wbQ?si=bmw_BMhGFSJuqLpD"

  return (
    <section className="py-8">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-40">
        {/* Section Title */}
        <h2 className="mb-6 text-2xl font-bold text-foreground righteous-regular">VIDEO</h2>

        {/* Featured Video Row */}
        <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Video Player */}
          <div className="relative w-full overflow-hidden rounded-lg bg-black h-[340px] sm:h-[400px]">
            {!isPlaying ? (
              <>
                <div className="absolute left-0 right-0 top-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
                  <p className="text-sm font-medium text-white">{featuredVideo.title}</p>
                </div>

                <div className="absolute inset-0">
                  <Image
                    src={featuredVideo.thumbnail || "/placeholder.svg"}
                    alt={featuredVideo.title}
                    fill
                    className="object-cover"
                  />
                  <button
                    type="button"
                    className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition-opacity hover:opacity-100"
                    onClick={() => setIsPlaying(true)}
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-black/70">
                      <Play className="h-8 w-8 fill-white text-white" />
                    </div>
                  </button>
                </div>

                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-3">
                  <div className="flex items-center gap-3">
                    <button className="text-white transition-colors hover:text-white/80" onClick={() => setIsPlaying(true)}>
                      <Play className="h-5 w-5 fill-white" />
                    </button>
                    <button className="text-white transition-colors hover:text-white/80" onClick={() => setIsMuted(!isMuted)}>
                      {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                    </button>
                    <div className="flex items-center gap-2 text-xs text-white">
                      <span>{currentTime}</span>
                      <span>/</span>
                      <span>{featuredVideo.duration}</span>
                    </div>
                    <div className="flex-1" />
                    <button className="text-white transition-colors hover:text-white/80">
                      <Maximize className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute inset-0">
                <iframe
                  key={`${featuredVideo.embedUrl}-${isMuted}`}
                  src={`${featuredVideo.embedUrl}?autoplay=1&mute=${isMuted ? 1 : 0}&playsinline=1`}
                  title={featuredVideo.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                  frameBorder="0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            )}
          </div>

          {/* Article Info */}
          <div className="flex flex-col justify-center">
            <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
              {featuredVideo.article.tags.map((tag, index) => (
                <span key={tag}>
                  <span className="cursor-pointer transition-colors hover:text-foreground">{tag}</span>
                  {index < featuredVideo.article.tags.length - 1 && <span className="ml-2">·</span>}
                </span>
              ))}
            </div>

            <h3 className="mb-4 text-2xl font-bold leading-tight text-foreground transition-colors hover:text-muted-foreground lg:text-3xl">
              {featuredVideo.article.headline}
            </h3>

            <p className="mb-4 leading-relaxed text-muted-foreground">{featuredVideo.article.description}</p>

            <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{featuredVideo.article.date}</span>
              </div>
              <div className="flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                <span>{featuredVideo.article.comments}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <a
                href={youtubeWatchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-sm font-medium text-foreground transition-colors hover:text-muted-foreground no-underline hover:no-underline"
              >
                Selengkapnya
                <span className="text-lg">-&gt;</span>
              </a>
            </div>
          </div>
        </div>

        {/* Video Cards Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {videoCards.map((video) => (
            <div key={video.id} className="group cursor-pointer">
              <Link href={"/daftar"}>
                <div className="relative mb-3 aspect-video overflow-hidden rounded-lg">
                  <Image
                    src={video.thumbnail || "/placeholder.svg"}
                    alt={video.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-black/60 transition-colors group-hover:bg-black/80">
                      <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
                    </div>
                  </div>
                  <div className="absolute left-2 top-2">
                    <span className="rounded bg-black/50 px-2 py-0.5 text-xs font-bold text-white">MISTAR</span>
                  </div>
                </div>
              </Link>

              <p className="mb-1 text-sm text-muted-foreground">{video.category}</p>

              <h4 className="mb-2 text-sm font-semibold leading-snug text-foreground transition-colors line-clamp-3 group-hover:text-muted-foreground">
                {video.title}
              </h4>

              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span>{video.date}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MessageSquare className="h-3 w-3" />
                  <span>{video.comments}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}




