import React from 'react';
import { CategoryId, Player, GameSettings } from '../types';
import { CATEGORIES_META } from '../data/logos';
import { sounds } from '../utils/audio';
import { Globe2, Gamepad2, Car, Trophy, Sparkles, ArrowRight, Play, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface CategorySelectionProps {
  players: Player[];
  settings: GameSettings;
  onSelectCategory: (categoryId: CategoryId) => void;
  onBack: () => void;
}

const ICONS_MAP: Record<string, React.ReactNode> = {
  Globe2: <Globe2 className="w-8 h-8" />,
  Gamepad2: <Gamepad2 className="w-8 h-8" />,
  Car: <Car className="w-8 h-8" />,
  Trophy: <Trophy className="w-8 h-8" />,
  Sparkles: <Sparkles className="w-8 h-8" />,
};

export const CategorySelection: React.FC<CategorySelectionProps> = ({
  players,
  settings,
  onSelectCategory,
  onBack,
}) => {
  const [selectedCategory, setSelectedCategory] = React.useState<CategoryId>('all');

  const handleStartGame = (catId: CategoryId) => {
    sounds.playClick();
    onSelectCategory(catId);
  };

  return (
    <div id="category-selection-container" className="max-w-4xl mx-auto px-4 py-8">
      {/* Top Navigation & Back button */}
      <div className="flex items-center justify-between mb-6">
        <button
          type="button"
          id="btn-back-to-players"
          onClick={() => {
            sounds.playClick();
            onBack();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-all text-sm font-semibold"
        >
          <ArrowRight className="w-4 h-4" />
          <span>تعديل اللاعبين</span>
        </button>

        {/* Players Summary Chips */}
        <div className="flex items-center gap-2 flex-wrap justify-end">
          {players.map((p) => (
            <div
              key={p.id}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-xs font-bold text-slate-200"
            >
              <span
                className="w-5 h-5 rounded-md flex items-center justify-center text-xs"
                style={{ backgroundColor: p.color }}
              >
                {p.avatar}
              </span>
              <span>{p.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Main Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-3 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          الخطوة 2: اختيار نوع اللوجو
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
          عايزين تخمنوا أنهي نوع من الشعارات؟
        </h1>
        <p className="text-slate-400 mt-2 text-base max-w-xl mx-auto">
          اختر المجال المفضل لديكم: أعلام دول، ألعاب فيديو، ماركات سيارات، أو أندية رياضية
        </p>
      </motion.div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        {CATEGORIES_META.map((cat, idx) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              onClick={() => {
                sounds.playClick();
                setSelectedCategory(cat.id);
              }}
              id={`card-category-${cat.id}`}
              className={`relative cursor-pointer rounded-3xl p-6 border-2 transition-all flex flex-col justify-between overflow-hidden group ${
                isSelected
                  ? 'bg-slate-900 border-amber-400 shadow-2xl shadow-amber-500/10 scale-[1.02]'
                  : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              {/* Background gradient hint */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${cat.color} opacity-5 group-hover:opacity-10 transition-opacity`}
              />

              {/* Card Header & Icon */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`p-3.5 rounded-2xl bg-gradient-to-br ${cat.color} text-white shadow-lg`}
                  >
                    {ICONS_MAP[cat.icon]}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                      {cat.count} شعار
                    </span>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                    )}
                  </div>
                </div>

                <h3 className="text-xl font-black text-white group-hover:text-amber-300 transition-colors">
                  {cat.titleArabic}
                </h3>
                <p className="text-xs text-slate-400 mt-1 font-medium">{cat.titleEnglish}</p>
                <p className="text-sm text-slate-300/80 mt-3 leading-relaxed">{cat.description}</p>
              </div>

              {/* Bottom Card Action */}
              <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between text-xs font-bold">
                <span className={isSelected ? 'text-amber-400' : 'text-slate-400'}>
                  {isSelected ? 'تم الاختيار ✓' : 'اضغط للاختيار'}
                </span>
                <span className="text-slate-500 group-hover:text-slate-300 transition-colors">
                  {settings.roundCount} أسئلة في الجولة
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Launch Game Button */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <button
          type="button"
          id="btn-start-game-now"
          onClick={() => handleStartGame(selectedCategory)}
          className="w-full sm:w-auto min-w-[300px] bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xl px-10 py-4 rounded-2xl shadow-xl shadow-amber-500/25 flex items-center justify-center gap-3 transition-all transform active:scale-95 cursor-pointer"
        >
          <Play className="w-6 h-6 fill-current rotate-180" />
          <span>بدء التحدي الآن!</span>
        </button>
      </div>
    </div>
  );
};
