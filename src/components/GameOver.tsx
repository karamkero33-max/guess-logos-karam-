import React, { useEffect, useState } from 'react';
import { Player, QuestionHistory } from '../types';
import { sounds } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Trophy, Medal, RotateCcw, Award, CheckCircle2, XCircle, ChevronDown, ChevronUp, Users, Sparkles, Layers } from 'lucide-react';
import { motion } from 'motion/react';

interface GameOverProps {
  players: Player[];
  history: QuestionHistory[];
  onPlayAgain: () => void;
  onChangeCategory: () => void;
  onResetAll: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({
  players,
  history,
  onPlayAgain,
  onChangeCategory,
  onResetAll,
}) => {
  const [showHistory, setShowHistory] = useState(false);

  // Sort players by score descending
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  useEffect(() => {
    // Play fanfare
    sounds.playVictory();

    // Trigger celebratory confetti
    try {
      const count = 200;
      const defaults = {
        origin: { y: 0.7 },
      };

      const fire = (particleRatio: number, opts: confetti.Options) => {
        confetti({
          ...defaults,
          ...opts,
          particleCount: Math.floor(count * particleRatio),
        });
      };

      fire(0.25, {
        spread: 26,
        startVelocity: 55,
      });
      fire(0.2, {
        spread: 60,
      });
      fire(0.35, {
        spread: 100,
        decay: 0.91,
        scalar: 0.8,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 25,
        decay: 0.92,
        scalar: 1.2,
      });
      fire(0.1, {
        spread: 120,
        startVelocity: 45,
      });
    } catch {
      // Confetti fallback
    }
  }, []);

  const totalQuestions = history.length;
  const totalCorrect = history.filter((h) => h.isCorrect).length;
  const overallAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  return (
    <div id="game-over-container" className="max-w-4xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center p-4 rounded-3xl bg-amber-500/10 border border-amber-500/30 text-amber-400 mb-4 shadow-xl">
          <Trophy className="w-12 h-12 text-amber-400 animate-bounce" />
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
          انتهى التحدي! مبروك للفائز
        </h1>
        <p className="text-slate-400 mt-2 text-lg">
          أداء رائع ومنافسة قوية في تخمين الشعارات!
        </p>
      </motion.div>

      {/* Winner Podium Showcase */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl mb-8">
        <h2 className="text-xl font-bold text-center text-slate-300 mb-6 flex items-center justify-center gap-2">
          <Medal className="w-5 h-5 text-amber-400" />
          <span>ترتيب المتسابقين النهائي</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end mb-6">
          {/* 2nd Place (if exists) */}
          {sortedPlayers.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-950/80 border border-slate-800 rounded-3xl p-5 text-center flex flex-col items-center justify-center order-2 sm:order-1"
            >
              <div className="w-8 h-8 rounded-full bg-slate-700 text-slate-200 font-black text-sm flex items-center justify-center mb-2">
                2
              </div>
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg mb-2"
                style={{ backgroundColor: sortedPlayers[1].color }}
              >
                {sortedPlayers[1].avatar}
              </div>
              <div className="font-black text-white text-lg">{sortedPlayers[1].name}</div>
              <div className="text-amber-400 font-bold text-base mt-1">{sortedPlayers[1].score} نقطة</div>
              <div className="text-xs text-slate-400 mt-0.5">
                {sortedPlayers[1].correctCount} إجابات صحيحة
              </div>
            </motion.div>
          )}

          {/* 1st Place Champion */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`bg-gradient-to-b from-amber-500/20 via-slate-900 to-slate-950 border-2 border-amber-400 rounded-3xl p-6 text-center flex flex-col items-center justify-center shadow-2xl shadow-amber-500/10 order-1 sm:order-2 ${
              sortedPlayers.length === 1 ? 'sm:col-start-2' : ''
            }`}
          >
            <div className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 font-black text-xs flex items-center gap-1 mb-2 shadow-md">
              <Award className="w-3.5 h-3.5" />
              <span>المركز الأول (البطل 👑)</span>
            </div>
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-xl ring-4 ring-amber-400/40 mb-3"
              style={{ backgroundColor: winner.color }}
            >
              {winner.avatar}
            </div>
            <div className="font-black text-white text-2xl">{winner.name}</div>
            <div className="text-amber-300 font-black text-2xl mt-1">{winner.score} نقطة</div>
            <div className="text-xs text-amber-200/80 mt-1 font-semibold">
              {winner.correctCount} إجابات صحيحة • أعلى سلسلة: {winner.maxStreak} 🔥
            </div>
          </motion.div>

          {/* 3rd Place (if exists) */}
          {sortedPlayers.length > 2 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-slate-950/80 border border-slate-800 rounded-3xl p-5 text-center flex flex-col items-center justify-center order-3"
            >
              <div className="w-8 h-8 rounded-full bg-amber-800 text-amber-200 font-black text-sm flex items-center justify-center mb-2">
                3
              </div>
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-lg mb-2"
                style={{ backgroundColor: sortedPlayers[2].color }}
              >
                {sortedPlayers[2].avatar}
              </div>
              <div className="font-black text-white text-lg">{sortedPlayers[2].name}</div>
              <div className="text-amber-400 font-bold text-base mt-1">{sortedPlayers[2].score} نقطة</div>
              <div className="text-xs text-slate-400 mt-0.5">
                {sortedPlayers[2].correctCount} إجابات صحيحة
              </div>
            </motion.div>
          )}
        </div>

        {/* 4th, 5th, 6th Players List (if any) */}
        {sortedPlayers.length > 3 && (
          <div className="mt-4 pt-4 border-t border-slate-800 space-y-2">
            {sortedPlayers.slice(3).map((p, idx) => (
              <div
                key={p.id}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-950 border border-slate-800"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-500">#{idx + 4}</span>
                  <span
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                    style={{ backgroundColor: p.color }}
                  >
                    {p.avatar}
                  </span>
                  <span className="font-bold text-white text-sm">{p.name}</span>
                </div>
                <div className="text-sm font-black text-amber-400">{p.score} نقطة</div>
              </div>
            ))}
          </div>
        )}

        {/* Accuracy Statistics Row */}
        <div className="mt-6 pt-6 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="text-xs text-slate-400">إجمالي الأسئلة</div>
            <div className="text-lg font-black text-white mt-1">{totalQuestions} شعار</div>
          </div>
          <div className="p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="text-xs text-slate-400">الإجابات الصحيحة</div>
            <div className="text-lg font-black text-emerald-400 mt-1">{totalCorrect}</div>
          </div>
          <div className="col-span-2 sm:col-span-1 p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div className="text-xs text-slate-400">نسبة دقة التخمين</div>
            <div className="text-lg font-black text-amber-400 mt-1">{overallAccuracy}%</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
        <button
          type="button"
          id="btn-play-again-same"
          onClick={() => {
            sounds.playClick();
            onPlayAgain();
          }}
          className="w-full sm:w-auto min-w-[200px] py-4 px-6 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black rounded-2xl shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 text-base"
        >
          <RotateCcw className="w-5 h-5" />
          <span>إعادة التحدي فوراً</span>
        </button>

        <button
          type="button"
          id="btn-change-category"
          onClick={() => {
            sounds.playClick();
            onChangeCategory();
          }}
          className="w-full sm:w-auto min-w-[200px] py-4 px-6 bg-slate-900 border border-slate-700 hover:border-amber-400 text-white font-bold rounded-2xl shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 text-base"
        >
          <Layers className="w-5 h-5 text-amber-400" />
          <span>تغيير نوع اللوجو</span>
        </button>

        <button
          type="button"
          id="btn-new-players"
          onClick={() => {
            sounds.playClick();
            onResetAll();
          }}
          className="w-full sm:w-auto min-w-[180px] py-4 px-6 bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 font-semibold rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all text-base"
        >
          <Users className="w-5 h-5" />
          <span>لاعبين جدد</span>
        </button>
      </div>

      {/* Question History Review Toggle */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl">
        <button
          type="button"
          id="btn-toggle-round-review"
          onClick={() => setShowHistory(!showHistory)}
          className="w-full flex items-center justify-between text-white font-bold text-lg"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>مراجعة إجابات وتفاصيل الجولة ({history.length} شعارات)</span>
          </div>
          {showHistory ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
        </button>

        {showHistory && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-6 space-y-3 pt-4 border-t border-slate-800"
          >
            {history.map((item, idx) => (
              <div
                key={`${item.logo.id}-${idx}`}
                className={`p-4 rounded-2xl border flex items-center justify-between flex-wrap gap-4 ${
                  item.isCorrect
                    ? 'bg-emerald-500/5 border-emerald-500/20'
                    : 'bg-rose-500/5 border-rose-500/20'
                }`}
              >
                <div className="flex items-center gap-4">
                  {/* Logo thumbnail */}
                  <div className="w-14 h-14 rounded-xl bg-white p-1.5 flex items-center justify-center flex-shrink-0 shadow-sm">
                    <img
                      src={item.logo.imageUrl}
                      alt={item.logo.nameArabic}
                      referrerPolicy="no-referrer"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>

                  <div>
                    <div className="font-black text-white text-base flex items-center gap-2">
                      <span>{item.logo.nameArabic}</span>
                      <span className="text-xs text-slate-400 font-normal">({item.logo.nameEnglish})</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                      <span className="font-semibold text-slate-300">اللاعب: {item.playerName}</span>
                      <span>•</span>
                      <span>إجابته: {item.userAnswer}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {item.isCorrect ? (
                    <div className="flex items-center gap-1 text-emerald-400 font-bold text-sm bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>+{item.pointsEarned} نقطة</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 text-rose-400 font-bold text-sm bg-rose-500/10 px-3 py-1.5 rounded-xl border border-rose-500/20">
                      <XCircle className="w-4 h-4" />
                      <span>0 نقطة</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
};
