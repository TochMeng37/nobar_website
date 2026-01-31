import { Footer } from "@/components/client/footer"
import { LegacyHero } from "@/components/client/legacy-hero"
import { GoalShorts } from "@/components/goal-shorts"
import Leaguesnews from "@/components/leaguesnews"
import { SepakbolaWanita } from "@/components/sepakbola-wanita"
import { VideoSection } from "@/components/video-section"

export default function PublicHome() {
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto  w-full max-w-[1400px] px-4 sm:px-6 ">
        <LegacyHero />
        <GoalShorts />
        <Leaguesnews />
        <VideoSection />
        <SepakbolaWanita />
      </main>
      <Footer />
    </div>
  )
}
