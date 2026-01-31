"use client"
import { supabase } from "@/lib/supabase/client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { Eye, EyeOff, Star, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Image from "next/image"
import { useLanguage } from "@/hook/useLanguage"
import { withLocale } from "@/lib/i18n"
import { localizedHref } from "@/lib/route-map"
import { toastI18n } from "@/lib/toast-i18n"

export default function SignUpPage() {
    const router = useRouter()
    const [showPassword, setShowPassword] = useState(false)
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const lang = useLanguage((state) => state.lang)
    const t = useLanguage((state) => state.t)
    const signInWithGoogle = async () => {
        setLoading(true)
        toastI18n.loading(t("toastSigningIn"), "signup")

        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${location.origin}/auth/callback`,
            },
        })

        if (error) {
            setLoading(false)
            toastI18n.error(t("toastNetworkError"), "signup")
        }
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (loading) return
        setError(null)
        setLoading(true)
        toastI18n.loading(t("toastSigningUp"), "signup")

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                emailRedirectTo: `${location.origin}/auth/callback`,
            },
        })
        if (error) {
            setLoading(false)
            setError(error.message)
            toastI18n.error(error.message || t("toastNetworkError"), "signup")

            return
        }
        setLoading(false)
        if (data.session) {
            toastI18n.success(t("toastSignUpSuccess"), "signup")
            router.push(withLocale(lang, "/redirect"))
            return
        }

        toastI18n.success(t("toastSignUpCheckEmail"), "signup")
    }



    return (
        <div className="grid min-h-screen w-full lg:grid-cols-2">
            {/* Left Column - Sign Up Form */}
            <div className="relative flex flex-col justify-center bg-black px-6 py-12 text-white sm:px-12 lg:px-20 xl:px-24">
                {/* Back Button */}
                <Link
                    href={withLocale(lang, "/")}
                    className="lexend-400 absolute top-8 left-6 sm:left-12 inline-flex items-center gap-2 text-sm font-bold tracking-wider hover:text-[#00D9FF] transition-colors"
                >
                    <ArrowLeft className="h-4 w-4 " />
                    {t("back")}
                </Link>

                <div className="absolute top-8 right-6 sm:right-12">
                    <Image src="/nobar-logo.jpg" alt="NOBAR" width={60} height={60} className="rounded-xl" />
                </div>

                <div className="w-full max-w-md mx-auto mt-10">
                    <h1 className="text-4xl font-black mb-3 tracking-tight lexend-400">{t("createAccount")}</h1>
                    <p className="text-sm text-gray-300 mb-8 lexend-400">
                        {t("benefitCommunity")}
                    </p>

                    <form className="space-y-4" onSubmit={handleSubmit}>
                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email" className="sr-only">
                                {t("emailLabel")}
                            </Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder={t("emailPlaceholder")}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className=" lexend-400 h-12 bg-[#1A3A5C] border border-[#1f4f7a] text-white placeholder:text-gray-400 rounded-md focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
                                required
                            />
                        </div>

                        {/* Password */}
                        <div className="space-y-2 relative">
                            <Label htmlFor="password" className="sr-only lexend-400">
                                {t("passwordLabel")}
                            </Label>
                            <Input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                placeholder={t("passwordPlaceholder")}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="lexend-400 h-12 bg-[#1A3A5C] border border-[#1f4f7a] text-white placeholder:text-gray-400 rounded-md focus-visible:ring-2 focus-visible:ring-[#00D9FF] pr-10"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((p) => !p)}
                                className="absolute right-3 top-3 text-gray-400 hover:text-[#00D9FF] transition-colors"
                                aria-label={
                                    showPassword ? t("hidePassword") : t("showPassword")
                                }
                            >
                                {showPassword ? (
                                    <Eye className="h-5 w-5" />
                                ) : (
                                    <EyeOff className="h-5 w-5" />
                                )}
                            </button>
                        </div>

                        {/* Error */}
                        {error && (
                            <p className="text-sm text-red-300">{error}</p>
                        )}

                        {/* Submit */}
                        <Button
                            type="submit"
                            disabled={loading}
                            className="w-full h-12 bg-[#00D9FF] hover:bg-[#00B8E6] text-[#0A2342] font-bold text-base rounded-full mt-2 disabled:opacity-70"
                        >
                            {loading ? t("processing") : t("createAccount")}
                        </Button>

                        <div className="text-sm mt-4">
                            <span className="text-gray-400 lexend-400">
                                {t("forgotPassword")}{" "}
                            </span>
                            <Link
                                href="#"
                                className="text-[#00D9FF] font-bold hover:underline lexend-400"
                            >
                                {t("resetPassword")}
                            </Link>
                        </div>
                    </form>

                    <div className="relative my-8">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-[#1A3A5C]" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-[#0A2342] px-2 text-gray-400 lexend-400">{t("anotherWay")}</span>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <Button
                            type="button"
                            onClick={signInWithGoogle}
                            variant="outline"
                            className="w-full h-12 bg-white hover:bg-gray-100 text-black border-none font-bold rounded-full flex items-center justify-start px-4 relative"
                        >
                            <div className="absolute left-4">
                                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                                    <path
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                        fill="#EA4335"
                                    />
                                </svg>
                            </div>
                            <span className="w-full text-center dark:text-white lexend-400">{t("withGoogle")}</span>
                        </Button>

                        <Button
                            variant="outline"
                            className="w-full h-12 bg-white hover:bg-gray-100 dark:text-white text-black border-none font-bold rounded-full flex items-center justify-start px-4 relative"
                        >
                            <div className="absolute left-4">
                                <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current text-[#1877F2]" aria-hidden="true">
                                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                </svg>
                            </div>
                            <span className="w-full text-center lexend-400">{t("withFacebook")}</span>
                        </Button>
                    </div>

                    <div className="mt-8 text-center text-sm">
                        <span className="text-gray-400 lexend-400">{t("alreadyUser")}</span>
                        <Link href={localizedHref(lang, "sign-in")} className="text-[#00D9FF] font-bold hover:underline lexend-400">
                            {t("login")}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Right Column - Info Card */}
            <div
                className="relative hidden items-center justify-center overflow-hidden bg-cover bg-center p-12 lg:flex"
                style={{ backgroundImage: "url('/chinese/image.png')" }}
            >
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px]" />

                <div className="relative z-10 bg-[#0A2342] p-8 rounded-lg shadow-2xl max-w-md w-full border border-[#00D9FF]/20">
                    <ul className="space-y-6">
                        <li className="flex items-start gap-4">
                            <Star className="h-6 w-6 text-[#00D9FF] fill-[#00D9FF] shrink-0 mt-0.5" />
                            <span className="text-white font-medium leading-snug">
                                {t("benefitDebate")}
                            </span>
                        </li>
                        <li className="flex items-start gap-4">
                            <Star className="h-6 w-6 text-[#00D9FF] fill-[#00D9FF] shrink-0 mt-0.5" />
                            <span className="text-white font-medium leading-snug">
                                {t("benefitCommunity")}
                            </span>
                        </li>
                        <li className="flex items-start gap-4">
                            <Star className="h-6 w-6 text-[#00D9FF] fill-[#00D9FF] shrink-0 mt-0.5" />
                            <span className="text-white font-medium leading-snug">
                                {t("benefitAnalysis")}
                            </span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    )
}
