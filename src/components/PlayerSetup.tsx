import React, { useState } from 'react';
import { Player, GameSettings } from '../types';
import { sounds } from '../utils/audio';
import { Users, User, Plus, Trash2, Play, Settings2, Sparkles, Clock, HelpCircle, Eye } from 'lucide-react';
import { motion } from 'motion/react';

interface PlayerSetupProps {
  onStart: (players: Player[], settings: GameSettings) => void;
}

const AVATAR_OPTIONS = [
  '👑', '⚡', '🔥', '🎮', '⚽', '🚗', '🦁', '🚀', '🎯', '🏆', '💎', '🦊'
];

const COLOR_OPTIONS = [
  { name: 'أزرق', class: 'bg-blue-600', ring: 'ring-blue-500', hex: '#2563eb' },
  { name: 'أخضر', class: 'bg-emerald-600', ring: 'ring-emerald-500', hex: '#059669' },
  { name: 'كهرماني', class: 'bg-amber-500', ring: 'ring-amber-500', hex: '#f59e0b' },
  { name: 'وردي', class: 'bg-rose-600', ring: 'ring-rose-500', hex: '#e11d48' },
  { name: 'أرجواني', class: 'bg-purple-600', ring: 'ring-purple-500', hex: '#9333ea' },
  { name: 'سماوي', class: 'bg-cyan-500', ring: 'ring-cyan-500', hex: '#06b6d4' },
];

export const PlayerSetup: React.FC<PlayerSetupProps> = ({ onStart }) => {
  const [playerCount, setPlayerCount] = useState<number>(2);
  const [players, setPlayers] = useState<Player[]>([
    {
      id: 'p1',
      name: 'اللاعب 1',
      avatar: '👑',
      color: '#2563eb',
      score: 0,
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
    },
    {
      id: 'p2',
      name: 'اللاعب 2',
      avatar: '⚡',
      color: '#059669',
      score: 0,
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
    },
  ]);

  const [settings, setSettings] = useState<GameSettings>({
    roundCount: 10,
    timePerQuestion: 20,
    inputMode: 'choices',
    mysteryBlur: true,
    soundEnabled: true,
  });

  const [showAdvanced, setShowAdvanced] = useState(false);

  const handlePlayerCountChange = (count: number) => {
    sounds.playClick();
    setPlayerCount(count);
    if (count > players.length) {
      const newPlayers = [...players];
      for (let i = players.length; i < count; i++) {
        newPlayers.push({
          id: `p${i + 1}`,
          name: `اللاعب ${i + 1}`,
          avatar: AVATAR_OPTIONS[i % AVATAR_OPTIONS.length],
          color: COLOR_OPTIONS[i % COLOR_OPTIONS.length].hex,
          score: 0,
          correctCount: 0,
          streak: 0,
          maxStreak: 0,
        });
      }
      setPlayers(newPlayers);
    } else {
      setPlayers(players.slice(0, count));
    }
  };

  const handleUpdatePlayer = (index: number, field: keyof Player, value: string) => {
    const updated = [...players];
    updated[index] = { ...updated[index], [field]: value };
    setPlayers(updated);
  };

  const handleAddPlayer = () => {
    if (players.length >= 6) return;
    sounds.playClick();
    const idx = players.length;
    const newPlayer: Player = {
      id: `p${idx + 1}`,
      name: `اللاعب ${idx + 1}`,
      avatar: AVATAR_OPTIONS[idx % AVATAR_OPTIONS.length],
      color: COLOR_OPTIONS[idx % COLOR_OPTIONS.length].hex,
      score: 0,
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
    };
    setPlayers([...players, newPlayer]);
    setPlayerCount(players.length + 1);
  };

  const handleRemovePlayer = (index: number) => {
    if (players.length <= 1) return;
    sounds.playClick();
    const filtered = players.filter((_, i) => i !== index);
    setPlayers(filtered);
    setPlayerCount(filtered.length);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();
    // Validate names
    const sanitizedPlayers = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `اللاعب ${idx + 1}`,
      score: 0,
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
    }));
    onStart(sanitizedPlayers, settings);
  };

  return (
    <div id="player-setup-container" className="max-w-4xl mx-auto px-4 py-8">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="inline-flex items-center justify-center p-3 mb-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <Sparkles className="w-8 h-8 ml-2 text-amber-400" />
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">تحدي تخمين اللوجو</h1>
        </div>
        <p className="text-slate-400 text-lg max-w-xl mx-auto">
          الخطوة 1: أدخلوا أسماء المتسابقين واختاروا أشكالكم المميزة لبدء التحدي
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Mode Selector (Single vs Group) */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4 border-b border-slate-800/80 pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-white">عدد اللاعبين والتنافس</h2>
            </div>
            
            {/* Quick Count Tabs */}
            <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
              <button
                type="button"
                id="btn-single-player"
                onClick={() => handlePlayerCountChange(1)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${
                  players.length === 1
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                فردي (1)
              </button>
              <button
                type="button"
                id="btn-multi-player-2"
                onClick={() => handlePlayerCountChange(2)}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-1.5 ${
                  players.length === 2
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                ثنائي (2)
              </button>
              <button
                type="button"
                id="btn-multi-player-3"
                onClick={() => handlePlayerCountChange(3)}
                className={`px-3 py-2 rounded-xl text-sm font-bold transition-all ${
                  players.length === 3
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                3 لاعبين
              </button>
              <button
                type="button"
                id="btn-multi-player-4"
                onClick={() => handlePlayerCountChange(4)}
                className={`px-3 py-2 rounded-xl text-sm font-bold transition-all ${
                  players.length === 4
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                4 لاعبين
              </button>
            </div>
          </div>

          {/* Player Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {players.map((player, index) => (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative bg-slate-950/70 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 group hover:border-slate-700 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300">
                    اللاعب #{index + 1}
                  </span>
                  {players.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePlayer(index)}
                      className="text-slate-500 hover:text-rose-400 p-1 rounded-lg transition-colors"
                      title="حذف اللاعب"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {/* Avatar Picker */}
                  <div className="relative group/avatar">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-inner border border-white/10 cursor-pointer select-none transition-transform active:scale-95"
                      style={{ backgroundColor: player.color }}
                    >
                      {player.avatar}
                    </div>
                  </div>

                  {/* Name Input */}
                  <div className="flex-1">
                    <label className="block text-xs text-slate-400 mb-1 font-medium">اسم المتسابق</label>
                    <input
                      type="text"
                      id={`player-name-input-${index}`}
                      value={player.name}
                      onChange={(e) => handleUpdatePlayer(index, 'name', e.target.value)}
                      placeholder={`اسم اللاعب ${index + 1}`}
                      maxLength={20}
                      required
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all text-sm font-semibold"
                    />
                  </div>
                </div>

                {/* Avatar Quick Switcher */}
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1.5">اختر الرمز واللون</label>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                    {AVATAR_OPTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          handleUpdatePlayer(index, 'avatar', emoji);
                        }}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-all ${
                          player.avatar === emoji
                            ? 'bg-amber-500/20 border-2 border-amber-400 scale-110'
                            : 'bg-slate-900 border border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>

                  {/* Color Palettes */}
                  <div className="flex items-center gap-2 mt-2">
                    {COLOR_OPTIONS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => {
                          sounds.playClick();
                          handleUpdatePlayer(index, 'color', c.hex);
                        }}
                        className={`w-5 h-5 rounded-full transition-all ${c.class} ${
                          player.color === c.hex ? 'ring-2 ring-white scale-125' : 'opacity-70 hover:opacity-100'
                        }`}
                        title={c.name}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}

            {players.length < 6 && (
              <button
                type="button"
                id="btn-add-extra-player"
                onClick={handleAddPlayer}
                className="h-full min-h-[140px] border-2 border-dashed border-slate-800 hover:border-amber-500/50 hover:bg-amber-500/5 rounded-2xl flex flex-col items-center justify-center gap-2 text-slate-400 hover:text-amber-400 transition-all group"
              >
                <div className="p-3 rounded-full bg-slate-900 group-hover:bg-amber-500/20 transition-colors">
                  <Plus className="w-6 h-6" />
                </div>
                <span className="font-bold text-sm">إضافة لاعب جديد ({players.length}/6)</span>
              </button>
            )}
          </div>
        </div>

        {/* Game Rules & Settings Toggle */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-amber-400" />
              <h2 className="text-xl font-bold text-white">إعدادات وقوانين الجولة</h2>
            </div>
            <button
              type="button"
              id="btn-toggle-advanced-settings"
              onClick={() => setShowAdvanced(!showAdvanced)}
              className="text-xs text-amber-400 hover:text-amber-300 font-semibold underline underline-offset-4"
            >
              {showAdvanced ? 'إخفاء الإعدادات' : 'تخصيص الإعدادات (وقت، أسئلة)'}
            </button>
          </div>

          {/* Quick Summary or Expanded Options */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Round Questions Count */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-2">
                <HelpCircle className="w-4 h-4 text-amber-400" />
                عدد الشعارات بالجولة
              </div>
              <div className="flex items-center gap-2">
                {[5, 10, 15].map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSettings({ ...settings, roundCount: cnt });
                    }}
                    className={`flex-1 py-2 rounded-xl text-sm font-bold transition-all ${
                      settings.roundCount === cnt
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            {/* Timer per question */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                وقت التفكير للسؤال
              </div>
              <div className="flex items-center gap-2">
                {[
                  { label: '15 ث', val: 15 },
                  { label: '20 ث', val: 20 },
                  { label: '30 ث', val: 30 },
                  { label: 'بدون', val: 0 },
                ].map((t) => (
                  <button
                    key={t.val}
                    type="button"
                    onClick={() => {
                      sounds.playClick();
                      setSettings({ ...settings, timePerQuestion: t.val });
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                      settings.timePerQuestion === t.val
                        ? 'bg-cyan-500 text-slate-950'
                        : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input Mode */}
            <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mb-2">
                <Eye className="w-4 h-4 text-emerald-400" />
                طريقة التخمين
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setSettings({ ...settings, inputMode: 'choices' });
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    settings.inputMode === 'choices'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  4 خيارات
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    setSettings({ ...settings, inputMode: 'letters' });
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    settings.inputMode === 'letters'
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  حروف مبعثرة
                </button>
              </div>
            </div>
          </div>

          {/* Advanced toggleable items */}
          {showAdvanced && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap gap-6 items-center"
            >
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.mysteryBlur}
                  onChange={(e) => setSettings({ ...settings, mysteryBlur: e.target.checked })}
                  className="w-5 h-5 rounded text-amber-500 focus:ring-amber-500 bg-slate-900 border-slate-700"
                />
                <span className="text-sm font-medium text-slate-300">
                  تأثير التشويق الغامض (يبدأ اللوجو غير واضح ثم يصفو تدريجياً)
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => {
                    sounds.setMuted(!e.target.checked);
                    setSettings({ ...settings, soundEnabled: e.target.checked });
                  }}
                  className="w-5 h-5 rounded text-amber-500 focus:ring-amber-500 bg-slate-900 border-slate-700"
                />
                <span className="text-sm font-medium text-slate-300">
                  المؤثرات الصوتية التفاعلية
                </span>
              </label>
            </motion.div>
          )}
        </div>

        {/* Submit & Next Step Button */}
        <div className="flex justify-center pt-2">
          <button
            type="submit"
            id="btn-proceed-to-categories"
            className="w-full sm:w-auto min-w-[280px] bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xl px-8 py-4 rounded-2xl shadow-xl shadow-amber-500/25 flex items-center justify-center gap-3 transition-all transform active:scale-95 cursor-pointer"
          >
            <span>التالي: اختيار نوع اللوجو</span>
            <Play className="w-6 h-6 fill-current rotate-180" />
          </button>
        </div>
      </form>
    </div>
  );
};
