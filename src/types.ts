export type CategoryId = 'countries' | 'games' | 'cars' | 'clubs' | 'all';

export interface LogoItem {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  category: 'countries' | 'games' | 'cars' | 'clubs';
  imageUrl: string;
  hints: string[];
  funFact: string;
  acceptedAnswers: string[];
  options: string[]; // 4 Arabic choices for multiple choice mode
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  color: string;
  score: number;
  correctCount: number;
  streak: number;
  maxStreak: number;
}

export type GameStage = 'setup' | 'category' | 'playing' | 'roundResult' | 'gameOver';

export type InputMode = 'choices' | 'letters';

export interface GameSettings {
  roundCount: number;
  timePerQuestion: number; // seconds, 0 = unlimited
  inputMode: InputMode;
  mysteryBlur: boolean; // starts slightly blurred and sharpens
  soundEnabled: boolean;
}

export interface QuestionHistory {
  questionIndex: number;
  playerId: string;
  playerName: string;
  playerColor: string;
  logo: LogoItem;
  userAnswer: string;
  isCorrect: boolean;
  timeSpent: number;
  pointsEarned: number;
}
