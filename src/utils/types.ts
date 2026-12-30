import { Song, User } from '@prisma/client';

// 'PENDING' while the server is still checking the guess
export type CorrectStatus = 'CORRECT' | 'ALBUM' | 'WRONG';

// what the client gets about today's song before finishing
export interface DailyHeardle {
  heardleDay: number | null;
  link: string;
  // true while the server is switching to the next song
  updating: boolean;
}

export interface DailyAnswer {
  name: string;
  album: string | null;
  cover: string;
}

export type PublicUser = Pick<User, 'id' | 'name' | 'image'>;

export interface LocalGuessedSong {
  name: string;
  album?: string;
  cover: string;
  correctStatus: CorrectStatus | 'PENDING';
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
  submitGuess: (song: Song, day: number | null) => Promise<void>;
};

/////////////////////////////////////////////////////////

export type GuessType = 'session' | 'local';

/////////////////////////////////////////////////////////

export type LeaderboardUser = Pick<User, 'id' | 'name' | 'image' | 'earlySupporter'>;

export interface TodayStat {
  data: string[];
  completedAt: string | null;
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

export interface LeaderboardPage {
  entries: IndividualLeaderboardStat[];
  // null once there's nothing left to load
  nextOffset: number | null;
}

export type HeardleType = 'DAILY' | 'CUSTOM' | 'UNLIMITED';
