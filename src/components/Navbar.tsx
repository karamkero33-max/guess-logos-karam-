import React, { useState } from 'react';
import { GameStage } from '../types';
import { sounds } from '../utils/audio';
import { Sparkles, HelpCircle, Volume2, VolumeX, RotateCcw, X } from 'lucide-react';

interface NavbarProps {
  currentStage: GameStage;
  onReset: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentStage, onReset }) => {
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const toggleSound = () => {
    const nextState = !isMuted;
    setIsMuted(nextState);
    sounds.setMuted(nextState);
  };

  return (
    <>
      <header className="border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo / Title */}
          <div
            onClick={() => {
              if (currentStage !== 'setup') {
                if (window.confirm('هل تريد العودة للشاشة الرئيسية؟')) {
                  onReset();
                }
              }
            }}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <span className="font-black text-lg tracking-tight text-white group-hover:text-amber-400 transition-colors">
                تحدي اللوجو
              </span>
              <span className="text-[10px] block text-slate-400 font-semibold -mt-1">
                Logo Quiz Challenge
              </span>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="btn-how-to-play"
              onClick={() => {
                sounds.playClick();
                setShowHowToPlay(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">طريقة اللعب</span>
            </button>

            <button
              type="button"
              id="btn-nav-sound"
              onClick={toggleSound}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
              title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            </button>

            {currentStage !== 'setup' && (
              <button
                type="button"
                id="btn-nav-reset"
                onClick={() => {
                  if (window.confirm('هل تريد بدء لعبة جديدة من البداية؟')) {
                    onReset();
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 hover:bg-rose-500/20 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">لعبة جديدة</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* How to Play Modal */}
      {showHowToPlay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative">
            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="absolute top-4 left-4 text-slate-400 hover:text-white p-2 rounded-xl bg-slate-950 border border-slate-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">كيف تلعب تحدي اللوجو؟</h3>
                <p className="text-xs text-slate-400">قواعد التحدي والتنافس بين الأصدقاء</p>
              </div>
            </div>

            <div className="space-y-3.5 text-slate-300 text-sm leading-relaxed mb-6">
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-amber-400 font-bold ml-1">1. إدخال اللاعبين:</span>
                يمكنكم اللعب بمفردكم أو مع 2 إلى 6 لاعبين بنظام تبادل الأدوار التنافسي.
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-amber-400 font-bold ml-1">2. اختيار نوع اللوجو:</span>
                حددوا التصنيف الذي ترغبون بتخمينه: أعلام دول، ألعاب فيديو، ماركات سيارات، أندية رياضية، أو تحدي شامل مختلط.
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-amber-400 font-bold ml-1">3. احتساب النقاط:</span>
                100 نقطة لكل إجابة صحيحة + بونص سرعة + مضاعف الحماس عند توالي الإجابات الصحيحة متتالية (Streak 🔥).
              </div>
              <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800">
                <span className="text-amber-400 font-bold ml-1">4. وسائل المساعدة:</span>
                استخدموا حذف إجابتين (50:50) أو طلب تلميح ذكي في حال واجهتم صعوبة!
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowHowToPlay(false)}
              className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-base transition-all"
            >
              فهمت، لنبدأ التحدي!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
