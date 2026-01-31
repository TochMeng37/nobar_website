import Image from "next/image"
import { Clock, MessageSquare } from "lucide-react"
import Link from "next/link"

interface ArticleCard {
    id: number
    image: string
    category: string
    title: string
    date: string
    comments: number
}

const articles: ArticleCard[] = [
    {
        id: 1,
        image: "/women-football-team-celebration-green-field-champi.jpg",
        category: "FEATURES",
        title: "MLSC Jakarta Seri 1 2025 - 2026: Sukses Besar Di 10 Kota, Kini Bersiap Menuju Seri 2 & All-Stars!",
        date: "23 Nov 2025",
        comments: 0,
    },
    {
        id: 2,
        image: "/women-football-match-action-yellow-jersey-blibli-s.jpg",
        category: "FEATURES",
        title: "MLSC Jakarta Seri 1 2025 -2026: Total Peserta Catat Sejarah, Antusiasme Semakin Tinggi",
        date: "23 Nov 2025",
        comments: 0,
    },
    {
        id: 3,
        image: "/women-football-team-celebration-podium-confetti-gr.jpg",
        category: "Indonesia",
        title: "MLSC Malang Seri 1 2025 - 2026: MI Al Ihsan dan SDN Mojorejo 01 Raih Gelar Juara",
        date: "17 Nov 2025",
        comments: 0,
    },
    {
        id: 4,
        image: "/women-football-team-celebration-solo-city-trophy-c.jpg",
        category: "Indonesia",
        title: "MLSC Solo Seri 1 2025 - 2026: Putri-Putri Kota 'Spirit Of Java' Kian Berambisi Jadi Pesepakbola Andal",
        date: "02 Nov 2025",
        comments: 0,
    },
]

export function SepakbolaWanita() {
    return (
        <section className="py-8">
            <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-40">
                <h2 className="mb-6 text-2xl font-bold text-foreground md:text-3xl righteous-regular">SEPAKBOLA WANITA</h2>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {articles.map((article) => (
                        <Link href="/daftar" key={article.id}>
                            <article
                                className="group cursor-pointer overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-lg"
                            >
                                <div className="relative aspect-[16/10] overflow-hidden">
                                    <Image
                                        src={article.image || "/placeholder.svg"}
                                        alt={article.title}
                                        fill
                                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                                    />
                                </div>

                                <div className="p-4">
                                    <span className="text-xs uppercase tracking-wide text-muted-foreground">{article.category}</span>

                                    <h3 className="mt-2 mb-3 line-clamp-3 text-sm font-bold leading-snug text-foreground group-hover:text-muted-foreground">
                                        {article.title}
                                    </h3>

                                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-3.5 w-3.5" />
                                            <span>{article.date}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <MessageSquare className="h-3.5 w-3.5" />
                                            <span>{article.comments}</span>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    )
}
