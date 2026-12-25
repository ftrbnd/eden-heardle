import { User } from '@prisma/client';

export interface LocalGuessedSong {
  name: string;
  album?: string;
  cover: string;
  correctStatus: 'CORRECT' | 'ALBUM' | 'WRONG';
}

export interface LocalStatistics {
  gamesPlayed: number;
  gamesWon: number;
  currentStreak: number;
  maxStreak: number;
  accuracy: number;
}

export interface LocalUser {
  guesses: LocalGuessedSong[];
  statistics: LocalStatistics;
  name?: 'anon';
}

export type LocalUserState = {
  statistics: LocalUser['statistics'];
  guesses: LocalUser['guesses'];
  name?: LocalUser['name'];
  updateGuesses: (guess: LocalGuessedSong) => void;
};

/////////////////////////////////////////////////////////

export type GuessType = 'session' | 'local';

/////////////////////////////////////////////////////////

export type LeaderboardUser = Pick<User, 'id' | 'name' | 'image' | 'earlySupporter'>;

export interface TodayStat {
  data: string[];
  user: LeaderboardUser;
  type: 'Today';
}

export interface WinPctStat {
  data: number;
  user: LeaderboardUser;
  type: 'WinPct';
}

export interface AccuracyStat {
  data: number;
  user: LeaderboardUser;
  type: 'Accuracy';
}

export interface CurStrkStat {
  data: number;
  user: LeaderboardUser;
  type: 'CurStrk';
}

export interface MaxStrkStat {
  data: number;
  user: LeaderboardUser;
  type: 'MaxStrk';
}

export interface LeaderboardStats {
  today: TodayStat[];
  winPercentages: WinPctStat[];
  accuracies: AccuracyStat[];
  currentStreaks: CurStrkStat[];
  maxStreaks: MaxStrkStat[];
}

export type IndividualLeaderboardStat = TodayStat | WinPctStat | AccuracyStat | CurStrkStat | MaxStrkStat;

export type HeardleType = 'DAILY' | 'CUSTOM' | 'UNLIMITED';
