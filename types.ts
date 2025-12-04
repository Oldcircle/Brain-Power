export interface Note {
  id: string;
  time: number; // The timestamp in ms when the note should be hit
  lane: number; // 0, 1, 2, 3 representing D, F, J, K
  hit?: boolean;
  missed?: boolean;
}

export interface BeatMap {
  title: string;
  bpm: number;
  notes: Note[];
  duration: number; // Total duration in ms
}

export enum GameState {
  MENU,
  LOADING,
  PLAYING,
  GAME_OVER
}

export interface GameStats {
  score: number;
  combo: number;
  maxCombo: number;
  perfect: number;
  good: number;
  miss: number;
}

export type AIProvider = 'google' | 'openai' | 'deepseek' | 'anthropic' | 'ollama' | 'custom';

export interface ModelConfig {
  id: string;
  name: string;
  provider: AIProvider;
  apiKey: string;
  baseUrl?: string;
  modelName: string;
}

export type Language = 'en' | 'zh';
