import React, { useState } from 'react';
import { GameStage, Player, GameSettings, CategoryId, LogoItem, QuestionHistory } from './types';
import { LOGO_DATABASE } from './data/logos';
import { PlayerSetup } from './components/PlayerSetup';
import { CategorySelection } from './components/CategorySelection';
import { GameScreen } from './components/GameScreen';
import { GameOver } from './components/GameOver';
import { Navbar } from './components/Navbar';

export default function App() {
  const [stage, setStage] = useState<GameStage>('setup');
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
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [activeLogos, setActiveLogos] = useState<LogoItem[]>([]);
  const [gameHistory, setGameHistory] = useState<QuestionHistory[]>([]);

  // 1. Players entered -> move to Category Selection
  const handlePlayerSetupComplete = (newPlayers: Player[], newSettings: GameSettings) => {
    setPlayers(newPlayers);
    setSettings(newSettings);
    setStage('category');
  };

  // Helper to filter and shuffle logos for a category
  const prepareLogos = (catId: CategoryId, count: number): LogoItem[] => {
    let pool = LOGO_DATABASE;
    if (catId !== 'all') {
      pool = LOGO_DATABASE.filter((l) => l.category === catId);
    }
    // Shuffle
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(count, shuffled.length));
  };

  // 2. Category Selected -> Start Game
  const handleCategorySelected = (catId: CategoryId) => {
    setSelectedCategory(catId);
    // Reset players scores for new run
    const freshPlayers = players.map((p) => ({
      ...p,
      score: 0,
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
    }));
    setPlayers(freshPlayers);

    const questions = prepareLogos(catId, settings.roundCount);
    setActiveLogos(questions);
    setGameHistory([]);
    setStage('playing');
  };

  // 3. Game finished -> show podium
  const handleGameOver = (updatedPlayers: Player[], history: QuestionHistory[]) => {
    setPlayers(updatedPlayers);
    setGameHistory(history);
    setStage('gameOver');
  };

  // 4. Replay same category & players
  const handlePlayAgain = () => {
    const freshPlayers = players.map((p) => ({
      ...p,
      score: 0,
      correctCount: 0,
      streak: 0,
      maxStreak: 0,
    }));
    setPlayers(freshPlayers);

    const questions = prepareLogos(selectedCategory, settings.roundCount);
    setActiveLogos(questions);
    setGameHistory([]);
    setStage('playing');
  };

  // 5. Change category with current players
  const handleChangeCategory = () => {
    setStage('category');
  };

  // 6. Reset all to setup
  const handleResetAll = () => {
    setStage('setup');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar currentStage={stage} onReset={handleResetAll} />

      {/* Main Content View Container */}
      <main className="flex-1 flex flex-col justify-center">
        {stage === 'setup' && (
          <PlayerSetup onStart={handlePlayerSetupComplete} />
        )}

        {stage === 'category' && (
          <CategorySelection
            players={players}
            settings={settings}
            onSelectCategory={handleCategorySelected}
            onBack={() => setStage('setup')}
          />
        )}

        {stage === 'playing' && (
          <GameScreen
            logos={activeLogos}
            players={players}
            settings={settings}
            onGameOver={handleGameOver}
            onExit={handleResetAll}
          />
        )}

        {stage === 'gameOver' && (
          <GameOver
            players={players}
            history={gameHistory}
            onPlayAgain={handlePlayAgain}
            onChangeCategory={handleChangeCategory}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Footer info */}
      <footer className="border-t border-slate-900 py-4 text-center text-xs text-slate-500">
        تحدي تخمين اللوجو • صُمم خصيصاً للمتعة والتنافس بين الأصدقاء والعائلة
      </footer>
    </div>
  );
}
