import { Award, Check, Trophy } from 'lucide-react';
import { useState } from 'react';
import { EXTRA_UI } from '../data/extraStrings';
import type { Language, LeaderboardEntry, PuzzleProgress } from '../types/puzzle';
import { computeDailyBenchmark, formatDuration } from '../utils/puzzleLogic';

interface DailyLeaderboardProps {
  date: string;
  progress: PuzzleProgress;
  language: Language;
  entries: LeaderboardEntry[];
  playerName: string;
  onSaveEntry: (name: string) => void;
}

export function DailyLeaderboard({
  date,
  progress,
  language,
  entries,
  playerName,
  onSaveEntry,
}: DailyLeaderboardProps) {
  const ex = EXTRA_UI[language];
  const [nameInput, setNameInput] = useState(playerName);
  const [savedFlag, setSavedFlag] = useState(false);

  const bench = computeDailyBenchmark(
    date,
    progress.elapsedSeconds,
    progress.attempts,
    progress.hintsUsed
  );

  // Determine which time bucket contains the player
  const playerBucketIdx = bench.buckets.findIndex(
    (b) => progress.elapsedSeconds < b.maxSec
  );

  const dayEntries = entries
    .filter((e) => e.date === date)
    .sort((a, b) => a.elapsedSeconds - b.elapsedSeconds || a.hintsUsed - b.hintsUsed)
    .slice(0, 8);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || 'Chef';
    onSaveEntry(cleaned);
    setSavedFlag(true);
    setTimeout(() => setSavedFlag(false), 2200);
  };

  return (
    <section className="bg-[#FFFDF9] border border-[#E5D9C3] rounded-2xl p-5 sm:p-6 warm-shadow panel-enter space-y-5">
      {/* Header + Tier */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#EFE5D2]">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#2D241C] flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#C7861B]" aria-hidden="true" />
            {ex.dailyStatsTitle}
          </h3>
          <p className="mt-1 text-xs text-[#685849]">{ex.dailyStatsSub}</p>
        </div>

        <div className="text-right">
          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2D6A4F]">
            <Award className="w-4 h-4 text-[#C7861B]" aria-hidden="true" />
            {ex.tiers[bench.tier]}
          </span>
          <p className="font-mono text-xs text-[#685849] tabular-nums">
            {ex.scoreLabel}: {bench.score}
          </p>
        </div>
      </div>

      {/* Key Comparison Stats */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="p-3 rounded-xl bg-[#E3F1EA]">
          <p className="text-[11px] font-medium text-[#2D6A4F]">{ex.yourTimeLabel}</p>
          <p className="mt-0.5 font-display text-xl font-semibold text-[#1E5B40] tabular-nums">
            {formatDuration(progress.elapsedSeconds)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-[#FCF2DC]">
          <p className="text-[11px] font-medium text-[#8C5B12]">{ex.medianLabel}</p>
          <p className="mt-0.5 font-display text-xl font-semibold text-[#593A0C] tabular-nums">
            {formatDuration(bench.medianSeconds)}
          </p>
        </div>
        <div className="p-3 rounded-xl bg-[#F5E9ED]">
          <p className="text-[11px] font-medium text-[#7C4257]">{ex.scoreLabel}</p>
          <p className="mt-0.5 font-display text-xl font-semibold text-[#4D2332] tabular-nums">
            {bench.score}
          </p>
        </div>
      </div>

      {/* Estimated Daily Time Distribution */}
      <div>
        <p className="text-xs font-semibold text-[#2D241C] mb-2.5">
          {ex.fasterThan(bench.percentileFaster)}
        </p>
        <div className="space-y-2">
          {bench.buckets.map((bucket, idx) => {
            const isYou = idx === playerBucketIdx;
            return (
              <div key={bucket.label} className="flex items-center gap-3 text-xs">
                <span
                  className={`w-16 font-mono tabular-nums shrink-0 ${
                    isYou ? 'font-bold text-[#2D6A4F]' : 'text-[#685849]'
                  }`}
                >
                  {bucket.label}
                </span>
                <div className="flex-1 h-5 bg-[#F2E9DA] rounded-md overflow-hidden">
                  <div
                    className={`h-full rounded-md transition-all duration-300 ${
                      isYou ? 'bg-[#2D6A4F]' : 'bg-[#D6C5A8]'
                    }`}
                    style={{ width: `${Math.max(10, bucket.pct * 2.4)}%` }}
                  />
                </div>
                <span
                  className={`w-12 text-right font-mono tabular-nums shrink-0 ${
                    isYou ? 'font-bold text-[#2D6A4F]' : 'text-[#685849]'
                  }`}
                >
                  {isYou ? `${bucket.pct}% ★` : `${bucket.pct}%`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Local Device Leaderboard */}
      <div className="pt-4 border-t border-[#EFE5D2]">
        <h4 className="font-display text-base font-semibold text-[#2D241C]">
          {ex.localBoardTitle}
        </h4>
        <p className="mt-0.5 text-xs text-[#685849]">{ex.localBoardHint}</p>

        <form onSubmit={handleSave} className="mt-3 flex items-center gap-2">
          <input
            type="text"
            value={nameInput}
            maxLength={28}
            onChange={(e) => setNameInput(e.target.value)}
            placeholder={ex.nicknamePlaceholder}
            className="flex-1 min-w-0 h-10 px-3 text-sm bg-[#FBF6EE] border border-[#D8C9AE] rounded-lg focus:outline-none focus:border-[#2D6A4F] focus:ring-2 focus:ring-[#2D6A4F]/20"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-[#FFFDF9] bg-[#2D6A4F] hover:bg-[#21513B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savedFlag ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                {ex.scoreSavedMsg}
              </>
            ) : (
              ex.saveScoreBtn
            )}
          </button>
        </form>

        {dayEntries.length === 0 ? (
          <p className="mt-3 text-xs text-[#8A7867]">{ex.noBoardYet}</p>
        ) : (
          <ol className="mt-3 divide-y divide-[#EFE5D2]">
            {dayEntries.map((entry, idx) => (
              <li
                key={entry.id}
                className="py-2 flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-semibold text-[#C7861B] w-5 tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="font-medium text-[#2D241C] truncate">{entry.name}</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-[#685849] shrink-0">
                  <span className="font-semibold text-[#2F855A]">
                    {formatDuration(entry.elapsedSeconds)}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
