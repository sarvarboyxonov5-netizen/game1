import React, { useEffect, useState } from 'react';
import { X, Gift, Trophy, Star, Lock, CheckCircle2, Coins } from 'lucide-react';
import {
  BestRecordsMap,
  canClaimDailyBonus,
  DAILY_COOLDOWN_MS,
  DAILY_REWARDS,
  getNextDailyRewardAmount,
  PlayerProgressState,
  ZONES,
} from '../game/types';

interface DailyBonusModalProps {
  progress: PlayerProgressState;
  coins: number;
  onClaim: () => number;
  onClose: () => void;
}

export const DailyBonusModal: React.FC<DailyBonusModalProps> = ({
  progress,
  coins,
  onClaim,
  onClose,
}) => {
  const [claimedAmount, setClaimedAmount] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const claimable = canClaimDailyBonus(progress, now);
  const nextReward = getNextDailyRewardAmount(progress);
  const currentCycleDay = progress.dailyStreak % DAILY_REWARDS.length;
  const remainingMs = Math.max(0, progress.dailyLastClaimAt + DAILY_COOLDOWN_MS - now);
  const remHours = Math.floor(remainingMs / (60 * 60 * 1000));
  const remMinutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));

  const handleClaim = () => {
    if (!claimable) return;
    const reward = onClaim();
    if (reward > 0) {
      setClaimedAmount(reward);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/85 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-xl max-h-[92dvh] overflow-y-auto bg-[#0e1526] border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gift className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-lg font-bold text-white">Kunlik Bonus</h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-900 border border-amber-500/40 rounded-lg px-2.5 py-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono-num text-xs font-bold text-amber-300">
                {coins.toLocaleString()}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Yopish"
              className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-300">
          Har kuni kirib, qurollar va bo&apos;yoqlar uchun bepul koin mukofotini oling.
        </p>

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
          {DAILY_REWARDS.map((amount, idx) => {
            const isCurrent = idx === currentCycleDay;
            const isPast = idx < currentCycleDay;
            return (
              <div
                key={idx}
                className={`rounded-xl p-2 text-center border ${
                  isCurrent && claimable
                    ? 'bg-amber-500/15 border-amber-400'
                    : isPast
                      ? 'bg-emerald-500/10 border-emerald-500/40'
                      : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                <div className="text-[11px] font-semibold text-slate-400">{idx + 1}-kun</div>
                <div className="font-mono-num text-sm font-bold text-amber-300 mt-1">+{amount}</div>
                <div className="mt-1 flex justify-center">
                  {isPast ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : isCurrent && claimable ? (
                    <span className="text-[10px] font-bold text-amber-300">Tayyor</span>
                  ) : (
                    <span className="text-[10px] text-slate-500">Kutilmoqda</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {claimedAmount !== null && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/50 px-3 py-2 text-xs font-semibold text-emerald-300 text-center">
            Tabriklaymiz! +{claimedAmount} koin hisobingizga qo&apos;shildi.
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="text-xs text-slate-400">
            {claimable
              ? `Bugungi mukofot: +${nextReward} koin`
              : `Keyingi bonusga: ${remHours} soat ${remMinutes} daqiqa`}
          </div>

          <button
            type="button"
            disabled={!claimable}
            onClick={handleClaim}
            className={`min-h-[44px] px-5 rounded-xl font-display font-bold text-xs sm:text-sm transition-colors ${
              claimable
                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {claimable ? `Olish (+${nextReward})` : 'Bugun olingan'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface RecordsModalProps {
  records: BestRecordsMap;
  progress: PlayerProgressState;
  onClose: () => void;
}

export const RecordsModal: React.FC<RecordsModalProps> = ({ records, progress, onClose }) => {
  const totalBestScore = ZONES.reduce((sum, z) => sum + records[z.id].bestScore, 0);
  const bestWaveOverall = ZONES.reduce((max, z) => Math.max(max, records[z.id].bestWave), 0);

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/85 flex items-center justify-center safe-modal-pad">
      <div className="w-full max-w-2xl max-h-[92dvh] overflow-y-auto bg-[#0e1526] border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-cyan-400" />
            <h2 className="font-display text-lg font-bold text-white">Rekordlar va Natijalar</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Ochilgan zonalar</div>
            <div className="font-mono-num text-lg font-bold text-cyan-300">
              {progress.unlockedZones.length} / {ZONES.length}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Yutilgan zonalar</div>
            <div className="font-mono-num text-lg font-bold text-emerald-400">
              {progress.completedZones.length} / {ZONES.length}
            </div>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Umumiy rekord</div>
            <div className="font-mono-num text-lg font-bold text-amber-300">
              {totalBestScore.toLocaleString()}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          {ZONES.map((z) => {
            const rec = records[z.id];
            const unlocked = progress.unlockedZones.includes(z.id);
            const completed = progress.completedZones.includes(z.id);
            return (
              <div
                key={z.id}
                className="flex items-center justify-between gap-3 bg-slate-900/75 border border-slate-800 rounded-xl px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-display text-sm font-bold ${
                        unlocked ? z.accentClass : 'text-slate-400'
                      }`}
                    >
                      {z.name}
                    </span>
                    {completed ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Yutilgan
                      </span>
                    ) : unlocked ? (
                      <span className="text-[11px] font-semibold text-cyan-300">Ochiq</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                        <Lock className="w-3 h-3" />
                        Qulflangan
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{z.subtitle}</div>
                </div>

                <div className="text-right shrink-0 font-mono-num">
                  <div className="text-sm font-bold text-white">
                    {rec.bestScore.toLocaleString()} ball
                  </div>
                  <div className="text-[11px] text-slate-400">{rec.bestWave}-to&apos;lqin</div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-xs text-slate-400 text-center font-mono-num">
          Eng yuqori bosilgan to&apos;lqin: {bestWaveOverall}
        </div>
      </div>
    </div>
  );
};

interface RateUsModalProps {
  initialRating: number;
  initialFeedback: string;
  onSaveRating: (rating: number, feedback: string) => void;
  onClose: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Yaxshilash kerak',
  2: 'Qoniqarli',
  3: 'Yaxshi',
  4: 'Juda yaxshi',
  5: "A'lo o'yin!",
};

export const RateUsModal: React.FC<RateUsModalProps> = ({
  initialRating,
  initialFeedback,
  onSaveRating,
  onClose,
}) => {
  const [rating, setRating] = useState(initialRating > 0 ? initialRating : 5);
  const [feedback, setFeedback] = useState(initialFeedback);
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRating(rating, feedback.trim());
    setSaved(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/85 flex items-center justify-center safe-modal-pad">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#0e1526] border border-slate-700 rounded-2xl p-4 sm:p-5 space-y-4"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
            <h2 className="font-display text-lg font-bold text-white">O&apos;yinni baholang</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="min-w-[40px] min-h-[40px] rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300">
          Kiber-Arena 3D sizga yoqdimi? Bahoyingiz va takliflaringizni qoldiring.
        </p>

        <div className="flex items-center justify-center gap-2 py-1">
          {[1, 2, 3, 4, 5].map((star) => {
            const active = star <= rating;
            return (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setRating(star);
                  setSaved(false);
                }}
                aria-label={`${star} yulduz`}
                className={`min-w-[46px] min-h-[46px] rounded-xl border flex items-center justify-center transition-colors ${
                  active
                    ? 'bg-amber-500/15 border-amber-400 text-amber-400'
                    : 'bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                }`}
              >
                <Star className={`w-6 h-6 ${active ? 'fill-amber-400' : ''}`} />
              </button>
            );
          })}
        </div>

        <div className="text-center text-xs font-semibold text-amber-300">
          {RATING_LABELS[rating] ?? ''}
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-300" htmlFor="rate-feedback">
            Fikr yoki taklif (ixtiyoriy)
          </label>
          <textarea
            id="rate-feedback"
            rows={3}
            maxLength={240}
            value={feedback}
            onChange={(e) => {
              setFeedback(e.target.value);
              setSaved(false);
            }}
            placeholder="Masalan: Grafika va qurollar ajoyib..."
            className="w-full rounded-xl bg-slate-900 border border-slate-800 focus:border-cyan-400 outline-none px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 resize-none"
          />
        </div>

        {saved && (
          <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/50 px-3 py-2 text-xs font-semibold text-emerald-300 text-center">
            Rahmat! Bahoyingiz ({rating}/5) saqlandi.
          </div>
        )}

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold"
          >
            Yopish
          </button>
          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display font-bold text-xs sm:text-sm"
          >
            Saqlash
          </button>
        </div>
      </form>
    </div>
  );
};
