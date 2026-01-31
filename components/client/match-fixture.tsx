'use client';

import Image from 'next/image';

interface MatchFixtureProps {
  date: string;
  league: string;
  team1: string;
  team1Logo: string;
  team1Score: number;
  team2: string;
  team2Logo: string;
  team2Score: number;
  status: 'finished' | 'scheduled';
}

export function MatchFixture({
  date,
  league,
  team1,
  team1Logo,
  team1Score,
  team2,
  team2Logo,
  team2Score,
  status,
}: MatchFixtureProps) {
  const isFinished = status === 'finished';

  return (
    <div className="bg-gray-800 rounded-lg p-4 mb-3">
      <div className="text-xs text-gray-400 mb-3 flex justify-between">
        <span>{date}</span>
        <span>{league}</span>
      </div>

      <div className="flex items-center justify-between gap-4">
        {/* Team 1 */}
        <div className="flex-1 flex items-center justify-end gap-2">
          <span className="text-white font-medium text-sm text-right">{team1}</span>
          <div className="w-6 h-6 relative">
            <Image
              src={team1Logo || "/placeholder.svg"}
              alt={team1}
              fill
              className="object-contain"
            />
          </div>
        </div>

        {/* Score */}
        <div className="flex flex-col items-center gap-1 bg-gray-700 px-4 py-2 rounded">
          <span className="text-white font-bold text-lg">
            {team1Score} - {team2Score}
          </span>
          {isFinished && <span className="text-xs text-gray-400">FT</span>}
        </div>

        {/* Team 2 */}
        <div className="flex-1 flex items-center justify-start gap-2">
          <div className="w-6 h-6 relative">
            <Image
              src={team2Logo || "/placeholder.svg"}
              alt={team2}
              fill
              className="object-contain"
            />
          </div>
          <span className="text-white font-medium text-sm">{team2}</span>
        </div>
      </div>
    </div>
  );
}
