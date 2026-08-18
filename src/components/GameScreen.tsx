import React, { useState, useEffect, useRef, useMemo } from 'react';
import { LogoItem, Player, GameSettings, QuestionHistory } from '../types';
import { sounds } from '../utils/audio';
import { checkAnswerMatch, normalizeAnswerText } from '../utils/textMatcher';
import {
  Clock,
  Sparkles,
  Flame,
  HelpCircle,
  Zap,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  Volume2,
  VolumeX,
  Send,
  Delete,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface GameScreenProps {
  logos: LogoItem[];
  players: Player[];
  settings: GameSettings;
  onGameOver: (updatedPlayers: Player[], history: QuestionHistory[]) => void;
  onExit: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  logos,
  players: initialPlayers,
  settings,
  onGameOver,
  onExit,
}) => {
  // Game state
  const [players, setPlayers] = useState<Player[]>(initialPlayers);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(settings.timePerQuestion);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textInput, setTextInput] = useState<string>('');
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [shownHintIndex, setShownHintIndex] = useState<number>(-1);
  const [isImageBlurred, setIsImageBlurred] = useState<boolean>(settings.mysteryBlur);
  const [history, setHistory] = useState<QuestionHistory[]>([]);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [imageError, setImageError] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(!settings.soundEnabled);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const currentLogo = logos[currentIndex];
  const currentPlayer = players[currentPlayerIndex];

  // Scrambled letters for typing/letter mode
  const scrambledLetters = useMemo(() => {
    if (!currentLogo) return [];
    const nameWithoutSpaces = normalizeAnswerText(currentLogo.nameArabic).replace(/\s+/g, '');
    const letters = nameWithoutSpaces.split('');
    // Add some random Arabic letters as distractors
    const extraAlphabet = ['ا', 'ب', 'ت', 'ج', 'د', 'ر', 'س', 'ع', 'ف', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'];
    while (letters.length < 12) {
      const rand = extraAlphabet[Math.floor(Math.random() * extraAlphabet.length)];
      letters.push(rand);
    }
    // Shuffle
    return [...letters].sort(() => Math.random() - 0.5);
  }, [currentLogo]);

  // Reset per question
  useEffect(() => {
    setIsAnswered(false);
    setSelectedOption(null);
    setTextInput('');
    setEliminatedOptions([]);
    setShownHintIndex(-1);
    setIsImageBlurred(settings.mysteryBlur);
    setImageError(false);
    setTimeLeft(settings.timePerQuestion);
  }, [currentIndex, settings.timePerQuestion, settings.mysteryBlur]);

  // Timer countdown
  useEffect(() => {
    if (isAnswered || settings.timePerQuestion === 0 || isPaused) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }
        if (prev === 6) {
          sounds.playTimeWarning();
        } else if (prev <= 5) {
          sounds.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAnswered, isPaused, settings.timePerQuestion, currentIndex]);

  const handleTimeOut = () => {
    if (isAnswered) return;
    submitAnswer('', false);
  };

  const submitAnswer = (answer: string, isCorrectMatch: boolean) => {
    if (isAnswered) return;
    setIsAnswered(true);
    setIsImageBlurred(false);

    if (isCorrectMatch) {
      sounds.playCorrect();
    } else {
      sounds.playWrong();
    }

    // Points calculation: Base 100 + time bonus (0-50) + streak bonus
    const timeBonus = settings.timePerQuestion > 0 ? Math.round((timeLeft / settings.timePerQuestion) * 50) : 25;
    const streakBonus = Math.min(currentPlayer.streak * 10, 50);
    const pointsEarned = isCorrectMatch ? 100 + timeBonus + streakBonus : 0;

    // Update Player Stats
    const updatedPlayers = players.map((p, idx) => {
      if (idx === currentPlayerIndex) {
        const newStreak = isCorrectMatch ? p.streak + 1 : 0;
        return {
          ...p,
          score: p.score + pointsEarned,
          correctCount: isCorrectMatch ? p.correctCount + 1 : p.correctCount,
          streak: newStreak,
          maxStreak: Math.max(p.maxStreak, newStreak),
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);

    // Save history
    const historyItem: QuestionHistory = {
      questionIndex: currentIndex + 1,
      playerId: currentPlayer.id,
      playerName: currentPlayer.name,
      playerColor: currentPlayer.color,
      logo: currentLogo,
      userAnswer: answer || 'انتهى الوقت ⏳',
      isCorrect: isCorrectMatch,
      timeSpent: settings.timePerQuestion > 0 ? settings.timePerQuestion - timeLeft : 0,
      pointsEarned,
    };

    setHistory((prev) => [...prev, historyItem]);
  };

  const handleOptionClick = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    const isCorrect = checkAnswerMatch(option, currentLogo.acceptedAnswers) || option === currentLogo.nameArabic;
    submitAnswer(option, isCorrect);
  };

  const handleTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isAnswered || !textInput.trim()) return;
    const isCorrect = checkAnswerMatch(textInput, currentLogo.acceptedAnswers);
    submitAnswer(textInput, isCorrect);
  };

  // Lifelines
  const handleUse5050 = () => {
    if (isAnswered || eliminatedOptions.length > 0) return;
    sounds.playClick();
    const wrongOptions = currentLogo.options.filter(
      (opt) => !checkAnswerMatch(opt, currentLogo.acceptedAnswers) && opt !== currentLogo.nameArabic
    );
    const shuffled = [...wrongOptions].sort(() => Math.random() - 0.5);
    setEliminatedOptions(shuffled.slice(0, 2));
  };

  const handleUseHint = () => {
    if (isAnswered || shownHintIndex >= currentLogo.hints.length - 1) return;
    sounds.playClick();
    setShownHintIndex((prev) => prev + 1);
  };

  const handleNextQuestion = () => {
    sounds.playClick();
    if (currentIndex + 1 >= logos.length) {
      // Game Over
      onGameOver(players, history);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setCurrentPlayerIndex((prev) => (prev + 1) % players.length);
    }
  };

  const toggleSound = () => {
    const nextState = !soundMuted;
    setSoundMuted(nextState);
    sounds.setMuted(nextState);
  };

  const categoryLabels: Record<string, { label: string; badgeColor: string }> = {
    countries: { label: 'دول وأعلام', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
    games: { label: 'ألعاب فيديو', badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' },
    cars: { label: 'ماركات سيارات', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    clubs: { label: 'أندية رياضية', badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/30' },
  };

  const categoryInfo = categoryLabels[currentLogo.category] || {
    label: 'شعار',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
  };

  const timePercentage = settings.timePerQuestion > 0 ? (timeLeft / settings.timePerQuestion) * 100 : 100;

  return (
    <div id="game-screen-container" className="max-w-4xl mx-auto px-4 py-6">
      {/* Top Bar: Progress, Players Turn, Sound, Exit */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 mb-6 shadow-xl backdrop-blur-md">
        <div className="flex items-center justify-between flex-wrap gap-4">
          {/* Exit / Sound Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="btn-exit-game"
              onClick={() => {
                if (window.confirm('هل تريد إنهاء التحدي الحالي والعودة للشاشة الرئيسية؟')) {
                  onExit();
                }
              }}
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400 transition-colors"
              title="خروج من اللعبة"
            >
              <ArrowLeft className="w-4 h-4 rotate-180" />
            </button>
            <button
              type="button"
              id="btn-toggle-sound"
              onClick={toggleSound}
              className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-amber-400 transition-colors"
              title={soundMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            </button>
          </div>

          {/* Current Turn Badge */}
          <div className="flex items-center gap-3 bg-slate-950/80 px-4 py-2 rounded-2xl border border-slate-800">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shadow-md font-bold"
              style={{ backgroundColor: currentPlayer.color }}
            >
              {currentPlayer.avatar}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 font-medium">دور اللاعب:</span>
                <span className="text-sm font-black text-white">{currentPlayer.name}</span>
                {currentPlayer.streak >= 2 && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                    <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    {currentPlayer.streak} متتالي
                  </span>
                )}
              </div>
              <div className="text-xs font-bold text-amber-400">
                النقاط: {currentPlayer.score} نقطة ({currentPlayer.correctCount} صح)
              </div>
            </div>
          </div>

          {/* Question Counter */}
          <div className="text-left">
            <div className="text-xs text-slate-400 font-medium">الشعار الحالي</div>
            <div className="text-lg font-black text-white">
              <span className="text-amber-400">{currentIndex + 1}</span> / {logos.length}
            </div>
          </div>
        </div>

        {/* Question Progress Bar */}
        <div className="w-full bg-slate-950 h-2 rounded-full mt-4 overflow-hidden border border-slate-800/80">
          <div
            className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / logos.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Logo Display & Lifelines */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="relative bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center justify-center min-h-[300px] overflow-hidden">
            {/* Category Tag */}
            <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
              <span
                className={`text-xs font-black px-3 py-1 rounded-full border ${categoryInfo.badgeColor}`}
              >
                {categoryInfo.label}
              </span>
            </div>

            {/* Mystery Blur / Reveal Toggle */}
            {settings.mysteryBlur && !isAnswered && (
              <button
                type="button"
                onClick={() => {
                  sounds.playClick();
                  setIsImageBlurred(!isImageBlurred);
                }}
                className="absolute top-4 left-4 z-10 p-2 rounded-xl bg-slate-900/80 border border-slate-700 text-slate-300 hover:text-white text-xs flex items-center gap-1.5 backdrop-blur-sm"
                title="إزالة أو إعادة الضبابية"
              >
                {isImageBlurred ? <Eye className="w-4 h-4 text-amber-400" /> : <EyeOff className="w-4 h-4" />}
                <span className="hidden sm:inline">{isImageBlurred ? 'توضيح الشعار' : 'تغبيش'}</span>
              </button>
            )}

            {/* Logo Image Showcase */}
            <div className="w-full max-w-[260px] aspect-square flex items-center justify-center p-4 bg-white/95 rounded-2xl shadow-inner border border-slate-200/20 my-4 relative group">
              {!imageError ? (
                <img
                  src={currentLogo.imageUrl}
                  alt="Logo Quiz"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className={`max-w-full max-h-full object-contain select-none transition-all duration-500 drop-shadow-md ${
                    isImageBlurred ? 'blur-md grayscale scale-95' : 'blur-none scale-100'
                  }`}
                />
              ) : (
                <div className="text-center p-4 text-slate-800">
                  <div className="text-5xl mb-2">🏆</div>
                  <div className="font-bold text-sm">شعار {categoryInfo.label}</div>
                  <div className="text-xs text-slate-500 mt-1">خمن الاسم من التلميحات بالأسفل</div>
                </div>
              )}
            </div>

            {/* Timer countdown bar (if enabled) */}
            {settings.timePerQuestion > 0 && !isAnswered && (
              <div className="w-full mt-2">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5 px-1">
                  <div className="flex items-center gap-1 text-slate-400">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>الوقت المتبقي</span>
                  </div>
                  <span
                    className={
                      timeLeft <= 5
                        ? 'text-rose-400 animate-pulse text-sm font-black'
                        : 'text-cyan-400'
                    }
                  >
                    {timeLeft} ثانية
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      timeLeft <= 5 ? 'bg-rose-500' : timeLeft <= 10 ? 'bg-amber-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${timePercentage}%` }}
                  />
                </div>
              </div>
            )}

            {/* Lifelines Action Buttons */}
            {!isAnswered && (
              <div className="flex items-center gap-2 mt-4 w-full pt-4 border-t border-slate-800/80">
                {settings.inputMode === 'choices' && (
                  <button
                    type="button"
                    id="btn-lifeline-5050"
                    onClick={handleUse5050}
                    disabled={eliminatedOptions.length > 0}
                    className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                      eliminatedOptions.length > 0
                        ? 'opacity-40 border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                        : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300 hover:bg-indigo-500/20'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5 text-indigo-400" />
                    <span>حذف إجابتين (50:50)</span>
                  </button>
                )}

                <button
                  type="button"
                  id="btn-lifeline-hint"
                  onClick={handleUseHint}
                  disabled={shownHintIndex >= currentLogo.hints.length - 1}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition-all ${
                    shownHintIndex >= currentLogo.hints.length - 1
                      ? 'opacity-40 border-slate-800 bg-slate-900 text-slate-500 cursor-not-allowed'
                      : 'border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    تلميح {shownHintIndex >= 0 ? `(${shownHintIndex + 1}/${currentLogo.hints.length})` : ''}
                  </span>
                </button>
              </div>
            )}

            {/* Shown Hints Box */}
            {shownHintIndex >= 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs font-medium text-center"
              >
                💡 تلميح: {currentLogo.hints[shownHintIndex]}
              </motion.div>
            )}
          </div>
        </div>

        {/* Right Column: Interactive Answers / Input & Feedback */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          {!isAnswered ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col justify-center h-full">
              <div className="text-center mb-6">
                <h3 className="text-lg sm:text-xl font-bold text-white mb-1">
                  ما هو اسم هذا الشعار؟
                </h3>
                <p className="text-xs text-slate-400">
                  {settings.inputMode === 'choices'
                    ? 'اختر الإجابة الصحيحة من الخيارات التالية:'
                    : 'اكتب اسم الشعار أو اضغط على الحروف المبعثرة:'}
                </p>
              </div>

              {/* Mode A: 4 Multiple Choices */}
              {settings.inputMode === 'choices' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {currentLogo.options.map((option, idx) => {
                    const isEliminated = eliminatedOptions.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        id={`btn-option-${idx}`}
                        disabled={isEliminated}
                        onClick={() => handleOptionClick(option)}
                        className={`p-4 rounded-2xl font-bold text-base transition-all flex items-center justify-between border-2 select-none ${
                          isEliminated
                            ? 'opacity-20 bg-slate-950 border-slate-900 text-slate-600 line-through cursor-not-allowed'
                            : 'bg-slate-950/80 hover:bg-slate-800/90 border-slate-800 hover:border-amber-500/50 text-white hover:text-amber-300 hover:shadow-lg active:scale-95'
                        }`}
                      >
                        <span className="flex-1 text-right">{option}</span>
                        <span className="w-7 h-7 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-400 flex items-center justify-center ml-2">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* Mode B: Scrambled Letters & Text Typing */
                <div className="space-y-4">
                  <form onSubmit={handleTextSubmit} className="flex gap-2">
                    <input
                      type="text"
                      id="input-logo-answer"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      placeholder="اكتب اسم الشعار هنا..."
                      autoFocus
                      className="flex-1 bg-slate-950 border border-slate-700 rounded-2xl px-4 py-3.5 text-white font-bold text-base focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    />
                    <button
                      type="submit"
                      disabled={!textInput.trim()}
                      className="px-6 py-3.5 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black rounded-2xl transition-all flex items-center gap-2"
                    >
                      <span>تأكيد</span>
                      <Send className="w-4 h-4 rotate-180" />
                    </button>
                  </form>

                  {/* Scrambled letter tiles */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                      <span>أحرف مساعدة:</span>
                      {textInput.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setTextInput(textInput.slice(0, -1))}
                          className="text-rose-400 hover:text-rose-300 flex items-center gap-1 font-semibold"
                        >
                          <Delete className="w-3.5 h-3.5" />
                          <span>مسح حرف</span>
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center">
                      {scrambledLetters.map((char, i) => (
                        <button
                          key={`${char}-${i}`}
                          type="button"
                          onClick={() => {
                            sounds.playClick();
                            setTextInput((prev) => prev + char);
                          }}
                          className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 hover:border-amber-400 hover:bg-slate-800 text-white font-black text-lg transition-transform active:scale-90"
                        >
                          {char}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Answer Reveal & Feedback Screen */
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col justify-between h-full"
            >
              <div>
                {/* Result header banner */}
                <div
                  className={`p-4 rounded-2xl flex items-center gap-3 mb-6 ${
                    history[history.length - 1]?.isCorrect
                      ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                      : 'bg-rose-500/10 border border-rose-500/30 text-rose-400'
                  }`}
                >
                  {history[history.length - 1]?.isCorrect ? (
                    <CheckCircle2 className="w-8 h-8 flex-shrink-0" />
                  ) : (
                    <XCircle className="w-8 h-8 flex-shrink-0" />
                  )}
                  <div>
                    <div className="text-xl font-black">
                      {history[history.length - 1]?.isCorrect
                        ? 'إجابة صحيحة وممتازة! 🎉'
                        : 'إجابة خاطئة أو نفد الوقت! ❌'}
                    </div>
                    <div className="text-xs font-semibold mt-0.5 opacity-90">
                      {history[history.length - 1]?.isCorrect
                        ? `حصل ${currentPlayer.name} على +${history[history.length - 1]?.pointsEarned} نقطة!`
                        : `حظ أوفر للمتسابق ${currentPlayer.name} في الجولة القادمة`}
                    </div>
                  </div>
                </div>

                {/* Identity & Fun fact */}
                <div className="bg-slate-950/80 rounded-2xl p-4 border border-slate-800 mb-4">
                  <div className="text-xs text-slate-400 font-semibold mb-1">اسم الشعار الصحيح:</div>
                  <div className="text-2xl font-black text-white flex items-baseline gap-2">
                    <span>{currentLogo.nameArabic}</span>
                    <span className="text-sm font-medium text-slate-400">({currentLogo.nameEnglish})</span>
                  </div>

                  {currentLogo.funFact && (
                    <div className="mt-4 pt-3 border-t border-slate-800 text-xs text-slate-300 leading-relaxed">
                      <span className="text-amber-400 font-bold ml-1">هل تعلم؟</span>
                      {currentLogo.funFact}
                    </div>
                  )}
                </div>
              </div>

              {/* Next Question / Proceed Button */}
              <div className="pt-4">
                <button
                  type="button"
                  id="btn-next-question"
                  onClick={handleNextQuestion}
                  autoFocus
                  className="w-full py-4 bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-lg rounded-2xl shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                >
                  <span>
                    {currentIndex + 1 >= logos.length ? 'عرض النتيجة النهائية والترتيب' : 'الشعار التالي'}
                  </span>
                  <ArrowLeft className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Players Mini Scoreboard Bar at Bottom */}
      <div className="mt-6 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-3 flex items-center justify-around flex-wrap gap-3">
        {players.map((p, idx) => {
          const isCurrent = idx === currentPlayerIndex;
          return (
            <div
              key={p.id}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
                isCurrent
                  ? 'bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold scale-105'
                  : 'bg-slate-950/60 text-slate-400'
              }`}
            >
              <span
                className="w-6 h-6 rounded-lg flex items-center justify-center text-xs"
                style={{ backgroundColor: p.color }}
              >
                {p.avatar}
              </span>
              <span className="text-xs font-semibold">{p.name}:</span>
              <span className="text-xs font-black text-white">{p.score} نقطة</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
