"use client"

import { useState } from "react"
import Link from "next/link"
import { ChevronDown, User } from "lucide-react"
import Image from "next/image"
import { withLocale, type TranslationKey } from "@/lib/i18n"
import { localizedHref, type RouteKey } from "@/lib/route-map"
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher"
import { useLanguage } from "@/hook/useLanguage"
import { useLanguageSwitcher } from "@/hook/useLanguageSwitcher"

const leagues = [
    "Premier League",
    "La Liga",
    "Serie A",
    "Bundesliga",
    "Liga Champions",
    "Liga Europa",
    "MLS",
    "Saudi Pro League",
]

const englishClubs = [
    { name: "Manchester United", slug: "manchester-united", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/6L2gzDsL3Heh9Ws-fEQEa.png" },
    { name: "Liverpool", slug: "liverpool", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/tmZv8dlClMWNkgWchYra-.png" },
    { name: "Manchester City", slug: "manchester-city", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/xnuod9agz6j1RYdDVUCrn.png" },
    { name: "Chelsea", slug: "chelsea", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/SjdczUGF4_BRwRXxhI65A.png" },
    { name: "Arsenal", slug: "arsenal", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/FfpaluaVZU4S19noSGi6m.png" },
]

const spanishItalianClubs = [
    { name: "Real Madrid", slug: "real-madrid", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/rN_h_58vYH6QNSlgesrLa.png" },
    { name: "Barcelona", slug: "barcelona", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/L0l02f1V930n1JQzR5Fnt.png" },
    { name: "Juventus", slug: "juventus", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/jKrWLn2goLTV-uYPVDrvL.png" },
    { name: "Inter", slug: "inter-milan", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/8RPLqBhTiOe8QSPZ4kAhH.png" },
    { name: "Milan", slug: "ac-milan", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/7AjyU__RAhSnMGjEyEIjP.png" },
]

const otherClubs = [
    { name: "Bayern Munich", slug: "bayern-munich", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/ogelqCh0zli48-1z2qNHX.png" },
    { name: "PSG", slug: "paris-saint-germain", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/KeqIWUolCo2x1-vmVjwKz.png" },
    { name: "Inter Miami", slug: "inter-miami", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/U9R_IqdKS-CCFogeY-jpV.png" },
    { name: "Al-Nassr", slug: "al-nassr", logo: "https://cdn.sportfeeds.io/sdl/images/team/crest/large/cF9sBI7SdiCf9XE17A-je.png" },
]

const players = ["Cristiano Ronaldo", "Lionel Messi", "Erling Haaland", "Kylian Mbappe", "Lamine Yamal"]

const toSlug = (value: string) =>
    value
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]+/g, "")

type NavItem = {
    id: "livescore" | "news" | "tv-schedule" | "competitions"
    labelKey: TranslationKey
    routeKey: RouteKey
    hasDropdown?: boolean
    hasMegaMenu?: boolean
}

const navItems: NavItem[] = [
    { id: "livescore", labelKey: "navLiveScore", routeKey: "livescore" },
    { id: "news", labelKey: "navNews", routeKey: "home" },
    { id: "tv-schedule", labelKey: "navTvSchedule", routeKey: "jadwal-tv" },
    { id: "competitions", labelKey: "navCompetitions", routeKey: "kompetisi", hasDropdown: true, hasMegaMenu: true },
]

export function HeaderClient() {
    const [activeMenu, setActiveMenu] = useState<NavItem["id"] | null>(null)
    const { activeLocale } = useLanguageSwitcher()
    const t = useLanguage((state) => state.t)
    const localeHref = (path: string) => withLocale(activeLocale, path)

    return (
        <header className="sticky top-0 z-50 border-b border-border bg-background text-foreground">
            {/* Main Navigation Bar */}
            <div className="mx-auto flex max-w-350 items-center justify-between px-4 py-3 sm:px-6 lg:px-35">
                {/* Logo */}
                <Link href={localeHref("/")} className="flex items-center">
                    <span className="text-2xl font-bold tracking-tight">
                        <span className="inline-flex items-center gap-2">
                            <span className="righteous-regular">NOBAR</span>
                            <Image
                                src="/chinese/icons.png"
                                alt="NOBAR icon"
                                width={40}
                                height={40}
                                className="h-8 w-8"
                            />
                        </span>
                    </span>
                </Link>

                {/* Navigation Items */}
                <nav className="hidden items-center gap-1 md:flex">
                    {navItems.map((item) => (
                        <div
                            key={item.id}
                            className="relative"
                            onMouseEnter={() => item.hasMegaMenu && setActiveMenu(item.id)}
                            onMouseLeave={() => item.hasMegaMenu && setActiveMenu(null)}
                        >
                            {/* Nav item */}
                            {item.hasMegaMenu ? (
                                <button
                                    type="button"
                                    className={`lexend-400 relative z-10 righteous-regular flex items-center gap-1 px-4 py-2 text-sm font-medium
                                    no-underline hover:no-underline
                                    transition-colors duration-200 ease-out
                                    hover:text-[#2f55ce]
                                    ${activeMenu === item.id ? "text-[#2f55ce]" : "text-foreground"}`}
                                    onClick={(e) => e.preventDefault()}
                                    onFocus={() => setActiveMenu(item.id)}
                                    onBlur={() => setActiveMenu(null)}
                                >

                                    {t(item.labelKey)}
                                    {item.hasDropdown && (
                                        <ChevronDown
                                            className={`h-4 w-4 transition-transform ${activeMenu === item.id ? "rotate-180" : ""
                                                }`}
                                        />
                                    )}
                                </button>
                            ) : (
                                <Link
                                    href={localizedHref(activeLocale, item.routeKey)}
                                    className={`lexend-400 relative z-10 righteous-regular flex items-center gap-1 px-4 py-2 text-sm font-medium
                                    no-underline hover:no-underline
                                    transition-colors duration-200 ease-out
                                    hover:text-[#2f55ce]
                                    ${activeMenu === item.id ? "text-[#2f55ce]" : "text-foreground"}
                                `}
                                >

                                    {t(item.labelKey)}
                                    {item.hasDropdown && (
                                        <ChevronDown
                                            className={`h-4 w-4 transition-transform ${activeMenu === item.id ? "rotate-180" : ""
                                                }`}
                                        />
                                    )}
                                </Link>
                            )}

                            {/* ✅ Dropdown INSIDE hover container */}
                            {item.id === "competitions" && activeMenu === "competitions" && (
                                <div className="absolute left-0 top-full w-screen bg-background shadow-lg">

                                    <div className="mx-auto max-w-350 px-4 py-8">
                                        {/* your mega menu content */}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </nav>


                {/* Login Button */}
                <div className="hidden items-center gap-3 md:flex">
                    {/* <LanguageSwitcher /> */}
                    <Link href={localizedHref(activeLocale, "sign-in")}>
                        <button className="hidden items-center gap-2 text-sm text-foreground transition-colors hover:text-[#2f55ce] md:flex">
                            <User className="h-5 w-5" />
                            <span className="lexend-400">{t("login")}</span>
                        </button>
                    </Link>
                </div>
            </div>

            {/* Mega Menu Dropdown */}
            {activeMenu === "competitions" && (
                <div
                    className="absolute left-0 right-0 z-50 border-t border-border bg-background shadow-lg transition-colors"
                    onMouseEnter={() => setActiveMenu("competitions")}
                    onMouseLeave={() => setActiveMenu(null)}
                >
                    <div className="mx-auto max-w-350 px-4 py-8 sm:px-6 lg:px-10">
                        <div className="grid grid-cols-5 gap-8">
                            {/* Liga-liga */}
                            <div>
                                <h3 className="mb-4 text-sm text-muted-foreground">{t("sectionLeagues")}</h3>
                                <ul className="space-y-3">
                                    {leagues.map((league) => {
                                        const slug = toSlug(league)
                                        return (
                                            <li key={league}>
                                                <Link
                                                    href={localizedHref(activeLocale, "leagues", `/${slug}`)}
                                                    className="text-sm text-foreground transition-colors hover:text-[#2f55ce]"
                                                >
                                                    {league}
                                                </Link>
                                            </li>
                                        )
                                    })}
                                </ul>
                            </div>

                            {/* Klub Inggris */}
                            <div>
                                <h3 className="mb-4 text-sm text-muted-foreground">{t("sectionEnglishClubs")}</h3>
                                <ul className="space-y-3">
                                        {englishClubs.map((club) => (
                                            <li key={club.name}>
                                                <Link
                                                    href={localizedHref(activeLocale, "klub", `/${club.slug ?? toSlug(club.name)}`)}
                                                    className="flex items-center gap-3 text-sm text-foreground transition-colors hover:text-[#2f55ce]"
                                                >
                                                    <Image
                                                        src={club.logo || "/placeholder.svg"}
                                                        alt={club.name}
                                                        width={24}
                                                        height={24}
                                                        className="rounded-full"
                                                    />
                                                    {club.name}
                                                </Link>
                                            </li>
                                        ))}
                                </ul>
                            </div>

                            {/* Klub Spanyol & Italia */}
                            <div>
                                <h3 className="mb-4 text-sm text-muted-foreground">{t("sectionSpanishItalianClubs")}</h3>
                                <ul className="space-y-3">
                                        {spanishItalianClubs.map((club) => (
                                            <li key={club.name}>
                                                <Link
                                                    href={localizedHref(activeLocale, "klub", `/${club.slug ?? toSlug(club.name)}`)}
                                                    className="flex items-center gap-3 text-sm text-foreground transition-colors hover:text-[#2f55ce]"
                                                >
                                                    <Image
                                                        src={club.logo || "/placeholder.svg"}
                                                        alt={club.name}
                                                        width={24}
                                                        height={24}
                                                        className="rounded-full"
                                                    />
                                                    {club.name}
                                                </Link>
                                            </li>
                                        ))}
                                </ul>
                            </div>

                            {/* Lainnya */}
                            <div>
                                <h3 className="mb-4 text-sm text-muted-foreground">{t("sectionOthers")}</h3>
                                <ul className="space-y-3">
                                        {otherClubs.map((club) => (
                                            <li key={club.name}>
                                                <Link
                                                    href={localizedHref(activeLocale, "klub", `/${club.slug ?? toSlug(club.name)}`)}
                                                    className="flex items-center gap-3 text-sm text-foreground transition-colors hover:text-[#2f55ce]"
                                                >
                                                    <Image
                                                        src={club.logo || "/placeholder.svg"}
                                                        alt={club.name}
                                                        width={24}
                                                        height={24}
                                                        className="rounded-full"
                                                    />
                                                    {club.name}
                                                </Link>
                                            </li>
                                        ))}
                                    <li>
                                        <Link href={localeHref("/klub")} className="text-sm text-foreground transition-colors hover:text-[#2f55ce]">
                                            {t("sectionOtherClubs")}
                                        </Link>
                                    </li>
                                </ul>
                            </div>

                            {/* Pemain */}
                            <div>
                                <h3 className="mb-4 text-sm text-muted-foreground">{t("sectionPlayers")}</h3>
                                <ul className="space-y-3">
                                    {players.map((player) => (
                                        <li key={player}>
                                            <Link
                                                href={localeHref(`/pemain/${player.toLowerCase().replace(/ /g, "-")}`)}
                                                className="text-sm text-foreground transition-colors hover:text-[#2f55ce]"
                                            >
                                                {player}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </header>
    )
}
