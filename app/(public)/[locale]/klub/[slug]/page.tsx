'use client';
import { ArticleCard } from '@/components/client/article-card';
import { MatchFixture } from '@/components/client/match-fixture';

export default function KlubPage() {
  // Sample data - replace with real API data
  const articles = [
    {
      id: 1,
      image: '/placeholder.svg?height=300&width=500',
      title: 'UCL: Beli Pemain Januari, Bisakan Langsung Dijalankan?',
      author: 'Champions League',
      comments: 0,
      featured: true,
    },
    {
      id: 2,
      image: '/placeholder.svg?height=200&width=300',
      title: "Augsburg 'Troll' Kane & Bayern Dengan Meme Brutal",
      author: 'H. Kane',
      comments: 1,
    },
    {
      id: 3,
      image: '/placeholder.svg?height=200&width=300',
      title: "Kane 'Hilang' Saat Bayern Disingkat Augsburg",
      author: 'H. Kane',
      comments: 0,
    },
    {
      id: 4,
      image: '/placeholder.svg?height=200&width=300',
      title: 'Musiala Kembal! Bayern Sambut Kembali "Permata" Mereka Tujuh Bulan Setelah Cedera Parah',
      author: 'J. Musiala',
      comments: 1,
    },
    {
      id: 5,
      image: '/placeholder.svg?height=200&width=300',
      title: 'Rebel United - Ikon Bayern: Bir, Gin Tonic & Marlboro',
      author: 'Rebel United',
      comments: 0,
    },
    {
      id: 6,
      image: '/placeholder.svg?height=200&width=300',
      title: 'Kompany Angkat Suara Soal Pengalaman Menjejutkan Kari Yang Bermimpi Ke Madrid',
      author: 'L. Karl',
      comments: 1,
    },
  ];

  const matches = [
    {
      date: '29 Jan',
      league: 'Champions League',
      team1: 'PSV',
      team1Logo: '/placeholder.svg?height=24&width=24',
      team1Score: 1,
      team2: 'FCB',
      team2Logo: '/placeholder.svg?height=24&width=24',
      team2Score: 2,
      status: 'finished' as const,
    },
    {
      date: '1 Feb',
      league: 'Bundesliga',
      team1: 'HSV',
      team1Logo: '/placeholder.svg?height=24&width=24',
      team1Score: 0,
      team2: 'FCB',
      team2Logo: '/placeholder.svg?height=24&width=24',
      team2Score: 0,
      status: 'scheduled' as const,
    },
    {
      date: '8 Feb',
      league: 'Bundesliga',
      team1: 'FCB',
      team1Logo: '/placeholder.svg?height=24&width=24',
      team1Score: 23,
      team2: 'TSG',
      team2Logo: '/placeholder.svg?height=24&width=24',
      team2Score: 30,
      status: 'scheduled' as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-[1140px] px-6 sm:px-8 lg:px-10">
        <h2 className="text-3xl font-bold text-white mb-8">IKITISAR BAYERN MUNICH</h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Featured Article */}
            <ArticleCard
              image={articles[0].image}
              title={articles[0].title}
              author={articles[0].author}
              comments={articles[0].comments}
              featured
            />

            {/* Articles Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {articles.slice(1).map((article) => (
                <ArticleCard
                  key={article.id}
                  image={article.image}
                  title={article.title}
                  author={article.author}
                  comments={article.comments}
                />
              ))}
            </div>

            {/* Load More Button */}
            <div className="flex justify-center">
              <button className="px-8 py-2 border border-gray-600 text-gray-300 rounded-lg hover:border-gray-400 hover:text-white transition">
                Lainnya
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <h3 className="text-2xl font-bold text-white mb-6">PERTANDINGAN</h3>
              <div>
                {matches.map((match, index) => (
                  <MatchFixture
                    key={index}
                    date={match.date}
                    league={match.league}
                    team1={match.team1}
                    team1Logo={match.team1Logo}
                    team1Score={match.team1Score}
                    team2={match.team2}
                    team2Logo={match.team2Logo}
                    team2Score={match.team2Score}
                    status={match.status}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>

  );
}
